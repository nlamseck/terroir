// ─── TERROIR — app.js ────────────────────────────────────────────────────────
// Phase 1 MVP · Bourgogne only · Leaflet 1.9.4
// ─────────────────────────────────────────────────────────────────────────────

// ─── ÉTAT GLOBAL ─────────────────────────────────────────────────────────────

const state = {
  map:            null,
  aocLayer:       null,   // L.geoJSON des polygones INAO
  domainesLayer:  null,   // L.layerGroup des marqueurs
  domainMarkers:  [],     // [{ marker, domaine }]
  lang:           'fr',
};

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

const MAP_CONFIG = {
  center:  [47.05, 4.85],
  zoom:    8,
  minZoom: 5,
  maxZoom: 16,
};

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';                 
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

// Couleur par sous-région (champ `categorie` ou fallback sur `name`)
const AOC_COLORS = {
  'Chablis':           '#E05050',
  'Chablis premier cru': '#E05050',
  'Petit Chablis':     '#E05050',
  'Côte de Nuits':     '#C0392B',
  'Côte de Beaune':    '#A93226',
  'Côte Chalonnaise':  '#8E2218',
  'Mâconnais':         '#7A1C14',
  default:             '#8B1A2F',  // --wine
};

const DOMAINES_MIN_ZOOM = 9;

// ─── UTILITAIRES ─────────────────────────────────────────────────────────────

function getAOCColor(feature) {
  const name = feature.properties?.name || '';
  if (name.startsWith('Chablis') || name.startsWith('Petit Chablis')) return AOC_COLORS['Chablis'];
  if (name.includes('Nuits'))    return AOC_COLORS['Côte de Nuits'];
  if (name.includes('Beaune'))   return AOC_COLORS['Côte de Beaune'];
  if (name.includes('Mercurey') || name.includes('Givry') ||
      name.includes('Rully')    || name.includes('Montagny') ||
      name.includes('Bouzeron') || name.includes('Viré'))
                                 return AOC_COLORS['Côte Chalonnaise'];
  if (name.includes('Mâcon')    || name.includes('Pouilly') ||
      name.includes('Saint-Véran') || name.includes('Viré'))
                                 return AOC_COLORS['Mâconnais'];
  return AOC_COLORS.default;
}

// ─── CARTE ───────────────────────────────────────────────────────────────────

function initMap() {
  state.map = L.map('map', {
    center:        MAP_CONFIG.center,
    zoom:          MAP_CONFIG.zoom,
    minZoom:       MAP_CONFIG.minZoom,
    maxZoom:       MAP_CONFIG.maxZoom,
    zoomControl:   false,
  });

  L.tileLayer(TILE_URL, {
    attribution: TILE_ATTR,
    subdomains:  'abcd',
    maxZoom:     19,
  }).addTo(state.map);

  // Contrôle zoom en bas à droite
  L.control.zoom({ position: 'bottomright' }).addTo(state.map);
}

// ─── AOC — GEOJSON INAO ───────────────────────────────────────────────────────

/*à ajouter quand on aura la délimitation des domaines : 
async function initAOC() {
  const [vilagesRes, regionauxRes] = await Promise.all([
    fetch('data/bourgogne_aoc_villages.geojson'),
    fetch('data/bourgogne_aoc_regionaux.geojson')
  ]);
  const [villages, regionaux] = await Promise.all([
    vilagesRes.json(),
    regionauxRes.json(),
  ]);

  // AOC Villages — précises, style normal
  state.aocLayer = L.geoJSON(villages, {
    style: aocStyle,
    onEachFeature: onEachAOC,
  }).addTo(state.map);

  // AOC Régionales — rectangles, style plus discret
  L.geoJSON(regionaux, {
    style: f => ({ ...aocStyle(f), fillOpacity: 0.06, dashArray: '4 4' }),
    onEachFeature: onEachAOC,
  }).addTo(state.map);
}

function aocStyle(feature) {
  const color = getAOCColor(feature);
  return {
    color:       color,
    weight:      1.5,
    opacity:     0.7,
    fillColor:   color,
    fillOpacity: 0.13,
    className:   'aoc-zone',
  };
}
*/

async function initAOC() {
  let data;
  try {
    const res = await fetch('data/bourgogne_aoc_villages.geojson');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    console.error('TERROIR — Impossible de charger le GeoJSON AOC :', err);
    return;
  }
 
  state.aocLayer = L.geoJSON(data, {
    style:        aocStyle,
    onEachFeature: onEachAOC,
  }).addTo(state.map);
}

function aocStyle(feature) {
  const color = getAOCColor(feature);
  return {
    color:       color,
    weight:      1.5,
    opacity:     0.7,
    fillColor:   color,
    fillOpacity: 0.13,
    className:   'aoc-zone',
  };
}

function onEachAOC(feature, layer) {
  const name = feature.properties?.name || 'AOC inconnue';

  // Tooltip au survol
  layer.bindTooltip(name, {
    className:  'aoc-tooltip',
    sticky:     true,
    direction:  'top',
    offset:     [0, -4],
  });

  layer.on({
    mouseover(e) {
      e.target.setStyle({
        weight:      2.5,
        fillOpacity: 0.28,
        opacity:     1,
      });
      e.target.bringToFront();
    },
    mouseout(e) {
      state.aocLayer.resetStyle(e.target);
    },
    click(e) {
      state.map.fitBounds(e.target.getBounds(), { padding: [40, 40] });
    },
  });
}

// ─── DOMAINES ────────────────────────────────────────────────────────────────

function initDomaines() {
  const group = L.markerClusterGroup({
    disableClusteringAtZoom: 13,
    maxClusterRadius:        60,
    spiderfyOnMaxZoom:       true,
    showCoverageOnHover:     false,
    iconCreateFunction(cluster) {
      const count = cluster.getChildCount();
      const size  = count < 10 ? 32 : count < 50 ? 40 : 48;
      const large = count >= 50 ? ' large' : '';
      return L.divIcon({
        html:      `<div class="terroir-cluster-icon">${count}</div>`,
        className: `terroir-cluster${large}`,
        iconSize:  [size, size],
        iconAnchor:[size / 2, size / 2],
      });
    },
  });

  DOMAINES.forEach(domaine => {
    const marker = L.marker([domaine.lat, domaine.lng], {
      icon: L.divIcon({ className: 'domaine-marker' })
    });

    const desc = domaine.description || 'Domaine viticole de Bourgogne.';
    const popupContent = `
      <div class="tp-photo">
        <span class="tp-photo-label">W.I.P</span>
      </div>
      <div class="tp-body">
        <p class="tp-name">${domaine.name}</p>
        <p class="tp-desc">${desc.length > 80 ? desc.slice(0, 80) + '…' : desc}</p>
        <a class="tp-btn tp-btn-primary" href="domaine.html?id=${domaine.id}">Voir le domaine →</a>
        ${domaine.url
          ? `<a class="tp-btn" href="${domaine.url}" target="_blank" rel="noopener" style="margin-top:5px">Visiter le site ↗</a>`
          : ''
        }
      </div>
    `;

    marker.bindPopup(popupContent, {
      className: 'terroir-popup',
      maxWidth: 220,
      minWidth: 220,
    });

    group.addLayer(marker);
    state.domainMarkers.push({ marker, domaine });
  });

  state.domainesLayer = group;
  state.map.on('zoomend', updateDomainVisibility);
  updateDomainVisibility();
}

function updateDomainVisibility() {
  const zoom = state.map.getZoom();
  if (zoom >= DOMAINES_MIN_ZOOM) {
    state.domainesLayer.addTo(state.map);
  } else {
    state.domainesLayer.remove();
  }
}

// ─── SIDEBAR / BURGER ────────────────────────────────────────────────────────

function setupSidebar() {
  const burger   = document.getElementById('burgerBtn');
  const sidebar  = document.getElementById('sidebar');
  const backdrop = document.getElementById('backdrop');
  if (!burger || !sidebar) return;

  function openSidebar() {
    sidebar.classList.add('open');
    backdrop.classList.add('visible');
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('visible');
  }

  burger.addEventListener('click', () =>
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar()
  );
  backdrop.addEventListener('click', closeSidebar);
}

// ─── RECHERCHE ───────────────────────────────────────────────────────────────

function setupSearch() {
  const input    = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');
  const clearBtn = document.getElementById('searchClear');
  if (!input || !dropdown) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    clearBtn.style.display = q ? '' : 'none';

    if (q.length < 2) { dropdown.innerHTML = ''; dropdown.classList.remove('open'); return; }

    const results = (typeof DOMAINES !== 'undefined' ? DOMAINES : [])
      .filter(d => (d.nom || d.name || '').toLowerCase().includes(q))
      .slice(0, 8);

    if (!results.length) { dropdown.innerHTML = ''; dropdown.classList.remove('open'); return; }

    dropdown.innerHTML = results.map(d => `
      <div class="search-item" data-id="${d.id}" data-lat="${d.lat}" data-lng="${d.lng}">
        ${d.nom || d.name}
      </div>
    `).join('');
    dropdown.classList.add('open');

    dropdown.querySelectorAll('.search-item').forEach(el => {
      el.addEventListener('click', () => {
        const lat = parseFloat(el.dataset.lat);
        const lng = parseFloat(el.dataset.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          state.map.setView([lat, lng], 13, { animate: true });
          const found = state.domainMarkers.find(d => d.domaine.id === el.dataset.id);
          if (found) {
            state.map.once('zoomend', () => found.marker.openPopup());
          }
        }
        dropdown.classList.remove('open');
        input.value = el.textContent.trim();
      });
    });
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.style.display = 'none';
    dropdown.innerHTML = '';
    dropdown.classList.remove('open');
  });

  document.addEventListener('click', e => {
    if (!input.closest('.search-wrapper').contains(e.target)) {
      dropdown.classList.remove('open');
    }
  });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  initMap();
  await initAOC();     // async — attend le GeoJSON avant de continuer
  initDomaines();
  setupSidebar();
  setupSearch();
});
