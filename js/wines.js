const WINES = [
  // ─── CÔTE DE NUITS ──────────────────────────────────────────────────────────
  { id: 'w001', domaine_id: '1529', name: 'Gevrey-Chambertin',                  type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: 'Village',   appellation: 'Gevrey-Chambertin',    price: 32,  tags: ['Cerise noire', 'Épices', 'Sous-bois'] },
  { id: 'w002', domaine_id: '1529', name: 'Gevrey-Chambertin Craipillot',       type: 'rouge', cepage: 'Pinot Noir',  millesime: 2019, classif: '1er Cru',    appellation: 'Gevrey-Chambertin',    price: 65,  tags: ['Cassis', 'Fumée', 'Minéralité'] },
  { id: 'w003', domaine_id: '1529', name: 'Mazis-Chambertin',                   type: 'rouge', cepage: 'Pinot Noir',  millesime: 2018, classif: 'Grand Cru',  appellation: 'Mazis-Chambertin',     price: 145, tags: ['Truffe', 'Violette', 'Réglisse'] },
  { id: 'w004', domaine_id: '1523', name: 'Gevrey-Chambertin',                  type: 'rouge', cepage: 'Pinot Noir',  millesime: 2021, classif: 'Village',   appellation: 'Gevrey-Chambertin',    price: 38,  tags: ['Framboise', 'Cannelle', 'Fraîcheur'] },
  { id: 'w005', domaine_id: '1523', name: 'Gevrey-Chambertin Clos St-Jacques',  type: 'rouge', cepage: 'Pinot Noir',  millesime: 2019, classif: '1er Cru',    appellation: 'Gevrey-Chambertin',    price: 95,  tags: ['Cassis', 'Tabac', 'Pierre à fusil'] },
  { id: 'w006', domaine_id: '1544', name: 'Morey-Saint-Denis',                  type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: 'Village',   appellation: 'Morey-Saint-Denis',    price: 35,  tags: ['Groseille', 'Humus', 'Épices'] },
  { id: 'w007', domaine_id: '1544', name: 'Clos de la Roche',                   type: 'rouge', cepage: 'Pinot Noir',  millesime: 2018, classif: 'Grand Cru',  appellation: 'Clos de la Roche',     price: 180, tags: ['Truffe noire', 'Violette', 'Cerise noire'] },
  { id: 'w008', domaine_id: '1608', name: 'Vosne-Romanée',                      type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: 'Village',   appellation: 'Vosne-Romanée',        price: 55,  tags: ['Cerise confite', 'Rose', 'Épices'] },
  { id: 'w009', domaine_id: '1608', name: 'Échézeaux',                          type: 'rouge', cepage: 'Pinot Noir',  millesime: 2017, classif: 'Grand Cru',  appellation: 'Échézeaux',            price: 220, tags: ['Framboise', 'Sous-bois', 'Réglisse'] },
  { id: 'w010', domaine_id: '1538', name: 'Nuits-Saint-Georges',                type: 'rouge', cepage: 'Pinot Noir',  millesime: 2021, classif: 'Village',   appellation: 'Nuits-Saint-Georges',  price: 42,  tags: ['Cerise noire', 'Mûre', 'Tannins fermes'] },
  { id: 'w011', domaine_id: '1538', name: 'Nuits-Saint-Georges Les Vaucrains',  type: 'rouge', cepage: 'Pinot Noir',  millesime: 2018, classif: '1er Cru',    appellation: 'Nuits-Saint-Georges',  price: 88,  tags: ['Cuir', 'Épices', 'Minéralité'] },

  // ─── CÔTE DE BEAUNE ─────────────────────────────────────────────────────────
  { id: 'w012', domaine_id: '1522', name: 'Pommard',                            type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: 'Village',   appellation: 'Pommard',              price: 45,  tags: ['Cerise noire', 'Réglisse', 'Structure'] },
  { id: 'w013', domaine_id: '1522', name: 'Pommard Les Rugiens',                type: 'rouge', cepage: 'Pinot Noir',  millesime: 2019, classif: '1er Cru',    appellation: 'Pommard',              price: 95,  tags: ['Mûre', 'Graphite', 'Tannins nobles'] },
  { id: 'w014', domaine_id: '1522', name: 'Bourgogne Rouge',                    type: 'rouge', cepage: 'Pinot Noir',  millesime: 2022, classif: 'Régionale',  appellation: 'Bourgogne',            price: 22,  tags: ['Fraise', 'Framboise', 'Légèreté'] },
  { id: 'w015', domaine_id: '1533', name: 'Meursault',                          type: 'blanc', cepage: 'Chardonnay', millesime: 2021, classif: 'Village',   appellation: 'Meursault',            price: 58,  tags: ['Noisette', 'Beurre', 'Agrumes'] },
  { id: 'w016', domaine_id: '1533', name: 'Meursault Les Charmes',              type: 'blanc', cepage: 'Chardonnay', millesime: 2019, classif: '1er Cru',    appellation: 'Meursault',            price: 115, tags: ['Miel', 'Pierre à fusil', 'Amande'] },
  { id: 'w017', domaine_id: '1533', name: 'Auxey-Duresses Blanc',               type: 'blanc', cepage: 'Chardonnay', millesime: 2021, classif: 'Village',   appellation: 'Auxey-Duresses',       price: 38,  tags: ['Fleurs blanches', 'Citron', 'Craie'] },
  { id: 'w018', domaine_id: '1639', name: 'Puligny-Montrachet',                 type: 'blanc', cepage: 'Chardonnay', millesime: 2020, classif: 'Village',   appellation: 'Puligny-Montrachet',   price: 65,  tags: ['Citron vert', 'Acacia', 'Minéralité'] },
  { id: 'w019', domaine_id: '1639', name: 'Puligny-Montrachet La Garenne',      type: 'blanc', cepage: 'Chardonnay', millesime: 2019, classif: '1er Cru',    appellation: 'Puligny-Montrachet',   price: 125, tags: ['Pierre à fusil', 'Pomme verte', 'Iode'] },
  { id: 'w020', domaine_id: '1591', name: 'Chassagne-Montrachet Rouge',         type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: 'Village',   appellation: 'Chassagne-Montrachet', price: 45,  tags: ['Cerise', 'Épices', 'Finesse'] },
  { id: 'w021', domaine_id: '1591', name: 'Chassagne-Montrachet Blanc',         type: 'blanc', cepage: 'Chardonnay', millesime: 2020, classif: 'Village',   appellation: 'Chassagne-Montrachet', price: 52,  tags: ['Noisette', 'Agrumes', 'Gras'] },

  // ─── CÔTE CHALONNAISE ───────────────────────────────────────────────────────
  { id: 'w022', domaine_id: '1625', name: 'Givry Cellier aux Moines',           type: 'rouge', cepage: 'Pinot Noir',  millesime: 2020, classif: '1er Cru',    appellation: 'Givry',                price: 32,  tags: ['Groseille', 'Épices douces', 'Fraîcheur'] },
  { id: 'w023', domaine_id: '1625', name: 'Givry Blanc',                        type: 'blanc', cepage: 'Chardonnay', millesime: 2021, classif: 'Village',   appellation: 'Givry',                price: 22,  tags: ['Citron', 'Fleurs blanches', 'Pierre'] },

  // ─── MÂCONNAIS ──────────────────────────────────────────────────────────────
  { id: 'w024', domaine_id: '1685', name: 'Pouilly-Fuissé',                     type: 'blanc', cepage: 'Chardonnay', millesime: 2021, classif: 'Village',   appellation: 'Pouilly-Fuissé',       price: 28,  tags: ['Pêche blanche', 'Acacia', 'Minéralité'] },
  { id: 'w025', domaine_id: '1685', name: 'Saint-Véran',                        type: 'blanc', cepage: 'Chardonnay', millesime: 2022, classif: 'Village',   appellation: 'Saint-Véran',          price: 18,  tags: ['Citron', 'Pêche', 'Légèreté'] },
  { id: 'w026', domaine_id: '1685', name: 'Mâcon-Solutré',                      type: 'blanc', cepage: 'Chardonnay', millesime: 2022, classif: 'Village',   appellation: 'Mâcon-Villages',       price: 14,  tags: ['Fleurs blanches', 'Pomme', 'Fraîcheur'] },
  { id: 'w027', domaine_id: '1609', name: 'Viré-Clessé',                        type: 'blanc', cepage: 'Chardonnay', millesime: 2021, classif: 'Village',   appellation: 'Viré-Clessé',          price: 16,  tags: ['Poire', 'Citron confit', 'Finesse'] },
  { id: 'w028', domaine_id: '1609', name: 'Mâcon-Clessé Quintaine',             type: 'blanc', cepage: 'Chardonnay', millesime: 2020, classif: 'Village',   appellation: 'Mâcon-Clessé',         price: 22,  tags: ['Miel', 'Abricot', 'Floral'] },

  // ─── CHABLIS ────────────────────────────────────────────────────────────────
  { id: 'w029', domaine_id: '1539', name: 'Chablis Montée de Tonnerre',         type: 'blanc', cepage: 'Chardonnay', millesime: 2020, classif: '1er Cru',    appellation: 'Chablis',              price: 85,  tags: ['Iode', 'Pierre à fusil', 'Agrumes'] },
  { id: 'w030', domaine_id: '1539', name: 'Chablis Grand Cru Valmur',           type: 'blanc', cepage: 'Chardonnay', millesime: 2018, classif: 'Grand Cru',  appellation: 'Chablis Grand Cru',    price: 165, tags: ['Minéralité', 'Cire', 'Citron confit'] },
];
