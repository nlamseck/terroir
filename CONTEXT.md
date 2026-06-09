# Contexte projet — TERROIR

Tu travailles sur **TERROIR**, un site web de découverte de domaines viticoles.
Répertoire : `terroir/`  
Stack : HTML / CSS / JavaScript vanilla, Leaflet.js 1.9.4, aucun framework, aucun bundler.  
**Pour tester : obligatoire via HTTP** — `python3 -m http.server 8080` depuis `terroir/`, puis `http://localhost:8080`. Le `fetch()` du GeoJSON AOC échoue silencieusement en `file://`.

---

## Architecture actuelle

```
terroir/
├── index.html          (125 lignes)  — carte principale, point d'entrée
├── domaine.html        (441 lignes)  — page fiche domaine (?id=xxx)
├── wine.html           (371 lignes)  — page fiche vin (?id=xxx)
├── css/
│   └── style.css       (842 lignes)  — design system complet, dark wine/gold theme
├── js/
│   ├── app.js          (331 lignes)  — logique principale (carte, clusters, recherche, sidebar)
│   ├── domaines.js     (1 332 lignes) — 1 331 domaines de Bourgogne [id, name, lat, lng, url]
│   │                                    13 domaines pilotes enrichis : commune, superficie, fonde, description
│   ├── wines.js        (41 lignes)   — 30 vins illustratifs [id, domaine_id, name, type, cepage, millesime, classif, appellation, price, tags]
│   └── aoc.js          (0 lignes)    — vide, remplacé par le GeoJSON
└── data/
    ├── bourgogne_aoc_villages.geojson   (~750 KB) — 41 appellations communales INAO
    └── bourgogne_aoc_regionaux.geojson  — appellations régionales (non chargé pour l'instant)
```

Ordre de chargement dans **index.html** :
`leaflet.css` → `MarkerCluster.css` → `MarkerCluster.Default.css` → `style.css`  
`leaflet.js` → `leaflet.markercluster.js` → `domaines.js` → `aoc.js` → `wines.js` → `app.js`

Ordre de chargement dans **domaine.html** et **wine.html** :
`leaflet.css` (domaine.html seulement) → `style.css`  
`leaflet.js` (domaine.html seulement) → `domaines.js` → `wines.js` — pas d'app.js

---

## Design system (style.css)

Variables CSS racine :
```css
--bg: #0b0408          /* fond très sombre */
--wine: #8B1A2F        /* rouge bordeaux */
--wine-bright: #B52840
--gold: #C9944A        /* or */
--gold-dim: #A07030
--surface: rgba(14,5,9,0.94)
--surface2: rgba(20,8,14,0.97)
--border: rgba(139,26,47,0.22)
--border2: rgba(201,148,74,0.18)
--text1: #F2EAE3       /* blanc cassé */
--text2: #A08878       /* gris rosé */
--text3: #604840       /* gris foncé */
--bar-h: 62px
--sidebar-w: 280px
--panel-w: 390px
--r: 12px
--r-sm: 8px
--ease: 0.3s cubic-bezier(0.4, 0, 0.2, 1)
```

Composants CSS déjà définis (utilisables directement) :
- `.top-bar`, `.top-bar-left/center/right`
- `.burger-btn` (animation hamburger→croix via `.open`)
- `.logo`, `.logo-text`, `.logo-icon`
- `.search-bar`, `.search-wrapper`, `.search-dropdown`, `.search-clear`
- `.sidebar`, `.sidebar.open`, `.sidebar-nav`, `.nav-item`, `.badge`
- `.overlay-backdrop`, `.overlay-backdrop.active`
- `.panel`, `.panel.open`, `.panel-header`, `.panel-content`, `.panel-close`
- `.region-popup`, `.region-popup.active`
- `.filter-chip`, `.filter-chip.visible`
- `.wine-tooltip` — tooltip sombre (overrides Leaflet), utilisé sur les AOC
- `.aoc-tooltip` — tooltip clair (overrides Leaflet)
- `.btn-primary`, `.btn-primary.btn-full`, `.btn-outline`, `.btn-share`, `.btn-tasted`, `.btn-add-cart`
- `.tag`, `.tag.active`, `.tag-cloud`
- `.stat`, `.stat-num`, `.stat-label`
- `.catalogue-list`, `.wine-card`, `.wc-stripe`, `.wc-name`, `.wc-badges`
- `.wc-type-badge.rouge` — badge rouge bordeaux
- `.wc-type-badge.blanc` — badge or/doré
- `.toggle-label`, `.toggle-input`, `.toggle-slider`
- `.domaine-marker` — L.divIcon, point doré 8px via `::after` (pas de `html` dans le divIcon)
- `.terroir-cluster` / `.terroir-cluster.large` — conteneur cluster (background transparent)
- `.terroir-cluster-icon` — cercle bordeaux (100% width/height du parent), large → or
- `.terroir-popup` — popup Leaflet sombre avec `.tp-photo`, `.tp-body`, `.tp-name`, `.tp-desc`, `.tp-btn`, `.tp-btn-primary`
- `body.page` — pages secondaires (overflow-y auto, height auto)

---

## État de app.js

### `state` global
```js
const state = {
  map:           null,   // instance L.map
  aocLayer:      null,   // L.geoJSON polygones INAO
  domainesLayer: null,   // L.markerClusterGroup
  domainMarkers: [],     // [{ marker, domaine }]
  lang:          'fr',
};
```

### Carte
- Fond : **CartoDB dark_all** (`basemaps.cartocdn.com/dark_all/`)
- Centre : `[47.05, 4.85]`, zoom 8, minZoom 5, maxZoom 16
- Pas de `maxBounds` — navigation libre sur toute la France
- Zoom control en bas à droite (`zoomControl: false` dans L.map, ajouté manuellement)

### Couche AOC (`initAOC()` — async)
- `fetch('data/bourgogne_aoc_villages.geojson')` — échoue silencieusement si file://
- 41 appellations communales en MultiPolygon (INAO officiel)
- Couleurs par sous-région via `getAOCColor(feature)` :
  - Chablis / Petit Chablis → `#E05050`
  - Côte de Nuits → `#C0392B`
  - Côte de Beaune → `#A93226`
  - Côte Chalonnaise (Mercurey, Givry, Rully, Montagny, Bouzeron, Viré) → `#8E2218`
  - Mâconnais (Mâcon, Pouilly, Saint-Véran) → `#7A1C14`
  - défaut → `#8B1A2F`
- Tooltip sticky au survol (`.aoc-tooltip`), highlight + bringToFront au hover
- Clic → `fitBounds` avec padding 40px
- `state.aocLayer.resetStyle(e.target)` sur mouseout — ne pas utiliser `null` pour `state.aocLayer`

### Couche domaines (`initDomaines()`)
- `L.markerClusterGroup` avec :
  - `disableClusteringAtZoom: 13` — marqueurs individuels à partir du zoom 13
  - `maxClusterRadius: 60`
  - `spiderfyOnMaxZoom: true`
  - `showCoverageOnHover: false`
  - `iconCreateFunction` custom : `.terroir-cluster` + `.terroir-cluster-icon`
    - < 10 domaines → size 32px
    - 10–49 → size 40px
    - ≥ 50 → size 48px + classe `.large` (accent or)
- Marqueurs individuels : `L.divIcon({ className: 'domaine-marker' })` — point doré via CSS `::after`
- Popup au clic : `.terroir-popup` avec photo placeholder, description tronquée à 80 chars
  - Bouton primary `.tp-btn-primary` → `domaine.html?id=${domaine.id}`
  - Bouton secondary `.tp-btn` → `domaine.url` (external, `target="_blank"`)
- Couche masquée en dessous de `DOMAINES_MIN_ZOOM = 9` via `updateDomainVisibility()` sur `zoomend`
- `state.domainMarkers` = `[{ marker, domaine }]` — disponible pour recherche et filtrage

### UI
- Sidebar burger : `setupSidebar()` — toggle `.open` / backdrop `.visible`
- Recherche : `setupSearch()` — autocomplete sur `DOMAINES`, min 2 chars, 8 résultats
  - Clic → `setView([lat, lng], 13)` + `map.once('zoomend', () => marker.openPopup())`
  - Le `data-id` est stocké sur chaque `.search-item` pour retrouver le marker via `state.domainMarkers`
- Backdrop : classe `.visible` (pas `.active`) pour la sidebar

### Séquence d'init (DOMContentLoaded)
```js
initMap();
await initAOC();   // async, doit être attendue
initDomaines();
setupSidebar();
setupSearch();
```

---

## Structure de domaines.js

Chaque entrée : `{ id, name, lat, lng, url }`  
13 domaines pilotes enrichis avec des champs supplémentaires : `commune`, `superficie`, `fonde`, `description`

IDs des domaines pilotes (avec données complètes) :
`1522` Violot-Guillemard (Pommard) · `1523` Esmonin (Gevrey) · `1529` Tortochot (Gevrey) · `1533` Ampeau (Meursault) · `1538` Chicotot (NSG) · `1539` Raveneau (Chablis) · `1544` Castagnier (Morey-St-Denis) · `1591` Maltroye (Chassagne) · `1608` Mugneret (Vosne-Romanée) · `1609` Michel (Clessé) · `1625` Thenard (Givry) · `1639` Maroslavac-Leger (Puligny) · `1685` Trouillet (Solutré)

---

## Structure de wines.js

```js
const WINES = [
  { id: 'w001', domaine_id: '1529', name: '...', type: 'rouge', cepage: 'Pinot Noir',
    millesime: 2020, classif: 'Village', appellation: 'Gevrey-Chambertin', price: 32,
    tags: ['Cerise noire', 'Épices', 'Sous-bois'] },
  ...
]
```

- 30 vins au total, liés aux 13 domaines pilotes
- `type` : `'rouge'` | `'blanc'`
- `classif` : `'Grand Cru'` | `'1er Cru'` | `'Village'` | `'Régionale'`
- Couvre 4 sous-régions : Côte de Nuits, Côte de Beaune, Côte Chalonnaise, Mâconnais + Chablis
- `domaine_id` = string (doit correspondre à `id` dans domaines.js)

---

## Pages secondaires

### domaine.html (`?id=xxx`)
- Charge `domaines.js` + `wines.js` + Leaflet (mini-carte)
- Pas de `app.js`
- Trouve le domaine par `DOMAINES.find(d => d.id === id)`
- Affiche : hero gradienté, chips (commune, superficie), metadata conditionnelle, mini-carte CartoDB dark, description, grille de wine cards, 6 domaines les plus proches
- Si le domaine a des vins dans `WINES` → cards cliquables `wine.html?id=wXXX`
- Si pas de vins → shimmer placeholders
- Back button → `index.html`
- i18n : French seulement (pas de toggle FR/EN sur ces pages)

### wine.html (`?id=wXXX`)
- Charge `domaines.js` + `wines.js`
- Pas de Leaflet, pas de `app.js`
- Trouve le vin par `WINES.find(w => w.id === id)`
- Affiche : hero coloré rouge (wine gradient) ou blanc (gold gradient), badge type, fiche technique, description générique par type, tags terroir, bloc achat
- Bouton "Acheter" → modale de confirmation → `window.open(domaine.url, '_blank')` + log `localStorage.terroir_clicks` `[{domaine_id, wine_id, timestamp}]`
- Back button → `domaine.html?id=DOMAINE_ID` (via `wine.domaine_id`)

---

## Ce qui n'existe pas encore (backlog)

- `data.js` — 12 grandes régions viticoles mondiales
- `lang.js` — i18n FR/EN sur index.html
- Panneaux latéraux (Social, Panier, Historique, Explorer, Catalogue, Paramètres)
- Popup de région sur la carte mondiale
- Filtre d'appellation + chip flottant
- Authentification + back-end + API REST
- Responsive mobile
- Polygones AOC précis pour domaines individuels
- Clustering amélioré aux zooms intermédiaires

---

## Conventions à respecter

- Pas de framework, pas de `import/export` — tout est global
- Ordre de chargement : données avant `app.js`, markercluster après leaflet
- Noms de champs domaines : `id`, `name`, `lat`, `lng`, `url`
- Toujours utiliser les variables CSS (`var(--wine)`, etc.) plutôt que des codes hex bruts
- Le backdrop sidebar utilise `.visible`, pas `.active` (`.active` est pour `.overlay-backdrop` dans d'autres contextes)
- `initAOC()` est async et doit être `await`-ée avant `initDomaines()`
- Ne jamais appeler `state.aocLayer.resetStyle()` si `state.aocLayer` est null
- Ne pas remettre `maxBounds` sans retirer aussi `maxBoundsViscosity` — les deux vont ensemble
- Les pages secondaires (domaine.html, wine.html) ont leurs propres styles inline + `<link css/style.css>` — elles n'utilisent pas les classes Leaflet de la carte principale
