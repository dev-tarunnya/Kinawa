
const REGIONS = {
  nheena: {
    name: 'Nheena',
    letter: 'N',
    color: '#4ecdc4',
    type: 'Sovereign Territory — Northern & Southern Divisions',
    districts: ['Maul', 'Vellos', 'Nsilla', 'Alace', 'Dasia', 'Dallas', 'Penella'],
    landmarks: 'Record of Landmarks — pending full list from client',
    image: 'https://z-cdn-media.chatglm.cn/files/2c5b4af4-ff28-4340-84a2-f3e0111df3db.png?auth_key=1883342652-1224711e57c24ae79dfe8aec14e5d34a-0-bbbff125aea2873a4b8059530a31c43f',
    // Hotspot position as % of master map image
    hotspot: { x: 28, y: 22 },
    description: 'Divided into Northern and Southern Nheera, this territory maintains the most extensive district network on Kinawa.'
  },
  pesca: {
    name: 'Pesca',
    letter: 'P',
    color: '#ff6b6b',
    type: 'Affiliated Territory — Pescia Pact',
    districts: ["Walter's", 'Lumley', 'Bexhill', 'Torside', 'Cove Point', 'Luxor', 'Waters', 'Imperia'],
    landmarks: 'Dashed boundary lines denote administrative districts',
    image: 'https://z-cdn-media.chatglm.cn/files/fc4d18e9-e429-400e-abff-9567bca76c11.png?auth_key=1883342652-7d239c249efb451ea08ea8b1faa669f0-0-513cb4c5fb471010454377e5eab699a1',
    hotspot: { x: 52, y: 58 },
    description: 'A pact-aligned territory with clearly delineated districts, known for its coastal settlements and trade routes.'
  },
  gea: {
    name: 'Gea',
    letter: 'G',
    color: '#a78bfa',
    type: 'Sovereign Territory — With Private Islands',
    districts: ['Nixta', 'Venio', 'Penza', 'Sakar', 'Dannos'],
    landmarks: 'Includes 3 Gea Private Islands — restricted access',
    image: 'https://z-cdn-media.chatglm.cn/files/5fe87da9-b391-46d3-b737-222f27e25dab.png?auth_key=1883342652-b3914ec826e04e31a54da99367d1d599-0-5fe773cf997655e96c9032e29f113eb7',
    hotspot: { x: 70, y: 30 },
    description: 'A geographically diverse territory that includes three privately held islands with restricted access protocols.'
  },
  sailors: {
    name: 'Sailors Sectors',
    letter: '—',
    color: '#60a5fa',
    type: 'Unclaimed — Maritime Zone',
    districts: ['Scanto', 'Cana', 'Gonto', 'Pala', 'Lokata', 'Kala', 'Dano'],
    landmarks: 'Blue maritime zones with island chains',
    image: 'https://z-cdn-media.chatglm.cn/files/cfe4e889-f5ba-496a-8429-4bcc3e3bf7ab.png?auth_key=1883342652-d3f72ad7a3494539ab72551766ff9e53-0-891a4e9b57084e4ee1a13885c655ad84',
    hotspot: { x: 40, y: 72 },
    description: 'A vast maritime zone populated by island sectors. No single affiliation claims sovereignty over these waters.'
  },
  fallad: {
    name: 'Fallad',
    letter: 'F',
    color: '#6bcb77',
    type: 'Sovereign Territory — Eastern Continent',
    districts: ['Fenda', 'Bentu', 'Kanine', 'Zabelle', 'Cilla', 'Tulla', 'Nilan', 'Getu', 'Juts', 'Nada'],
    landmarks: 'Dense district clustering suggests high population centers',
    image: 'https://z-cdn-media.chatglm.cn/files/dcf54ff6-26f6-43ee-942b-8d4b2be879be.png?auth_key=1883342652-8fc0910d8e3449c48818944969910ec7-0-c49067a0a0e15ade915fb077c691e099',
    hotspot: { x: 82, y: 55 },
    description: 'The most district-dense territory on Kinawa, suggesting significant urbanization and population concentration.'
  }
};

const LEGEND_DATA = [
  { letter: 'N', name: 'Nheena', color: '#4ecdc4', desc: 'Northern & Southern divisions' },
  { letter: 'P', name: 'Pesca', color: '#ff6b6b', desc: 'Pescia Pact affiliation' },
  { letter: 'S', name: 'East Scallus', color: '#ffd93d', desc: 'Scallus affiliation' },
  { letter: 'F', name: 'Fallad', color: '#6bcb77', desc: 'Eastern continent' },
  { letter: 'G', name: 'Gea', color: '#a78bfa', desc: 'With private islands' },
  { letter: '—', name: 'Unclaimed', color: '#5a6d8a', desc: 'No affiliation' }
];

// ── State ──
let currentView = 'master';
let panelVisible = true;
let scale = 1;
let panX = 0, panY = 0;
let isDragging = false;
let dragStartX = 0, dragStartY = 0;
let dragStartPanX = 0, dragStartPanY = 0;
let masterImgWidth = 0, masterImgHeight = 0;

// ── DOM refs ──
const mapViewport = document.getElementById('mapViewport');
const mapContainer = document.getElementById('mapContainer');
const masterMapImg = document.getElementById('masterMapImg');
const detailPanel = document.getElementById('detailPanel');
const detailMapImg = document.getElementById('detailMapImg');
const detailTitle = document.getElementById('detailTitle');
const detailClose = document.getElementById('detailClose');
const sidePanel = document.getElementById('sidePanel');
const minimap = document.getElementById('minimap');
const minimapViewport = document.getElementById('minimapViewport');
const compassEl = document.getElementById('compassEl');
const coordsDisplay = document.getElementById('coordsDisplay');
const legendList = document.getElementById('legendList');
const regionInfoContent = document.getElementById('regionInfoContent');
const loadingOverlay = document.getElementById('loadingOverlay');
const toastContainer = document.getElementById('toastContainer');

// ── Toast system ──
function showToast(message) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = message;
  toastContainer.appendChild(t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

// ── Build legend ──
function buildLegend() {
  legendList.innerHTML = '';
  LEGEND_DATA.forEach(item => {
    const el = document.createElement('div');
    el.className = 'legend-item';
    el.innerHTML = `
     
    `;
    el.addEventListener('click', () => {
      // If it's a mapped region, switch to it
      const key = Object.keys(REGIONS).find(k => REGIONS[k].name === item.name);
      if (key) switchView(key);
    });
    legendList.appendChild(el);
  });
}

// ── Build hotspots on master map ──
function buildHotspots() {
  // Remove existing hotspots
  mapContainer.querySelectorAll('.hotspot').forEach(h => h.remove());

  Object.entries(REGIONS).forEach(([key, region]) => {
    const h = document.createElement('div');
    h.className = 'hotspot';
    h.style.left = region.hotspot.x + '%';
    h.style.top = region.hotspot.y + '%';
    h.setAttribute('role', 'button');
    h.setAttribute('aria-label', `View ${region.name} detail map`);
    h.setAttribute('tabindex', '0');
    h.innerHTML = `
      
    `;
    h.addEventListener('click', (e) => {
      e.stopPropagation();
      switchView(key);
    });
    h.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchView(key);
      }
    });
    mapContainer.appendChild(h);
  });
}

// ── Region info panel ──
function showRegionInfo(key) {
  const r = REGIONS[key];
  if (!r) return;
  const cardClass = key === 'sailors' ? 'sailors' : key;
  regionInfoContent.innerHTML = `
    
  `;
}

// ── Switch view ──
function switchView(viewKey) {
  if (viewKey === 'master') {
    currentView = 'master';
    detailPanel.classList.remove('visible');
    resetMapView();
    regionInfoContent.innerHTML = `
      
    `;
  } else {
    const region = REGIONS[viewKey];
    if (!region) return;
    currentView = viewKey;
    detailMapImg.src = region.image;
    detailTitle.innerHTML = `<span>${region.letter === '—' ? '' : '(' + region.letter + ') '}</span>${region.name}`;
    detailPanel.classList.add('visible');
    showRegionInfo(viewKey);
  }

  // Update tabs
  document.querySelectorAll('.nav-tab').forEach(tab => {
    const isActive = tab.dataset.view === viewKey;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive);
  });
}

// ── Pan & Zoom ──
function updateTransform() {
  mapContainer.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  updateMinimap();
}

function resetMapView() {
  const vw = mapViewport.clientWidth;
  const vh = mapViewport.clientHeight;
  const iw = masterImgWidth || vw;
  const ih = masterImgHeight || vh;
  scale = Math.min(vw / iw, vh / ih) * 0.92;
  panX = (vw - iw * scale) / 2;
  panY = (vh - ih * scale) / 2;
  updateTransform();
}

function zoomTo(delta, cx, cy) {
  const oldScale = scale;
  scale = Math.max(0.3, Math.min(5, scale * (1 + delta)));
  // Zoom toward cursor
  const ratio = scale / oldScale;
  panX = cx - (cx - panX) * ratio;
  panY = cy - (cy - panY) * ratio;
  updateTransform();
}

function updateMinimap() {
  if (!masterImgWidth) return;
  const vw = mapViewport.clientWidth;
  const vh = mapViewport.clientHeight;
  const mmW = minimap.clientWidth;
  const mmH = minimap.clientHeight;

  // Visible rect in image coordinates
  const visX = -panX / scale;
  const visY = -panY / scale;
  const visW = vw / scale;
  const visH = vh / scale;

  // Convert to minimap %
  const mmScaleX = mmW / masterImgWidth;
  const mmScaleY = mmH / masterImgHeight;

  minimapViewport.style.left = (visX * mmScaleX) + 'px';
  minimapViewport.style.top = (visY * mmScaleY) + 'px';
  minimapViewport.style.width = Math.min(mmW, visW * mmScaleX) + 'px';
  minimapViewport.style.height = Math.min(mmH, visH * mmScaleY) + 'px';
}

// Mouse events for pan
mapViewport.addEventListener('mousedown', (e) => {
  if (currentView !== 'master') return;
  if (e.target.closest('.hotspot') || e.target.closest('.zoom-btn')) return;
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragStartPanX = panX;
  dragStartPanY = panY;
  mapViewport.style.cursor = 'grabbing';
});

window.addEventListener('mousemove', (e) => {
  // Update coordinates display
  if (masterImgWidth && currentView === 'master') {
    const rect = mapViewport.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const imgX = (mx - panX) / scale;
    const imgY = (my - panY) / scale;
    const lat = ((0.5 - imgY / masterImgHeight) * 180).toFixed(2);
    const lon = ((imgX / masterImgWidth - 0.5) * 360).toFixed(2);
    coordsDisplay.textContent = `LAT ${lat} / LON ${lon}`;
  }

  if (!isDragging) return;
  panX = dragStartPanX + (e.clientX - dragStartX);
  panY = dragStartPanY + (e.clientY - dragStartY);
  updateTransform();
});

window.addEventListener('mouseup', () => {
  isDragging = false;
  mapViewport.style.cursor = 'grab';
});

// Scroll zoom
mapViewport.addEventListener('wheel', (e) => {
  if (currentView !== 'master') return;
  e.preventDefault();
  const rect = mapViewport.getBoundingClientRect();
  const cx = e.clientX - rect.left;
  const cy = e.clientY - rect.top;
  zoomTo(e.deltaY > 0 ? -0.1 : 0.1, cx, cy);
}, { passive: false });

// Touch support
let touchStartDist = 0;
let touchStartScale = 1;
mapViewport.addEventListener('touchstart', (e) => {
  if (currentView !== 'master') return;
  if (e.touches.length === 1) {
    isDragging = true;
    dragStartX = e.touches[0].clientX;
    dragStartY = e.touches[0].clientY;
    dragStartPanX = panX;
    dragStartPanY = panY;
  } else if (e.touches.length === 2) {
    isDragging = false;
    touchStartDist = Math.hypot(
      e.touches[1].clientX - e.touches[0].clientX,
      e.touches[1].clientY - e.touches[0].clientY
    );
    touchStartScale = scale;
  }
}, { passive: true });

mapViewport.addEventListener('touchmove', (e) => {
  if (currentView !== 'master') return;
  if (e.touches.length === 1 && isDragging) {
    panX = dragStartPanX + (e.touches[0].clientX - dragStartX);
    panY = dragStartPanY + (e.touches[0].clientY - dragStartY);
    updateTransform();
  } else if (e.touches.length === 2) {
    const dist = Math.hypot(
      e.touches[1].clientX - e.touches[0].clientX,
      e.touches[1].clientY - e.touches[0].clientY
    );
    scale = Math.max(0.3, Math.min(5, touchStartScale * (dist / touchStartDist)));
    updateTransform();
  }
}, { passive: true });

mapViewport.addEventListener('touchend', () => {
  isDragging = false;
});

// Zoom buttons
document.getElementById('zoomIn').addEventListener('click', () => {
  const vw = mapViewport.clientWidth / 2;
  const vh = mapViewport.clientHeight / 2;
  zoomTo(0.2, vw, vh);
});
document.getElementById('zoomOut').addEventListener('click', () => {
  const vw = mapViewport.clientWidth / 2;
  const vh = mapViewport.clientHeight / 2;
  zoomTo(-0.2, vw, vh);
});
document.getElementById('zoomFit').addEventListener('click', resetMapView);
document.getElementById('resetView').addEventListener('click', () => {
  switchView('master');
  showToast('View reset to world map');
});

// Minimap click to navigate
minimap.addEventListener('click', (e) => {
  if (currentView !== 'master') return;
  const rect = minimap.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const mmW = minimap.clientWidth;
  const mmH = minimap.clientHeight;
  const vw = mapViewport.clientWidth;
  const vh = mapViewport.clientHeight;

  // Convert to image coords, then to pan position
  const imgX = (mx / mmW) * masterImgWidth;
  const imgY = (my / mmH) * masterImgHeight;
  panX = vw / 2 - imgX * scale;
  panY = vh / 2 - imgY * scale;
  updateTransform();
});

// Detail close
detailClose.addEventListener('click', () => switchView('master'));
detailPanel.addEventListener('click', (e) => {
  if (e.target === detailPanel) switchView('master');
});

// Panel toggle
document.getElementById('togglePanel').addEventListener('click', () => {
  panelVisible = !panelVisible;
  sidePanel.classList.toggle('collapsed', !panelVisible);
  minimap.classList.toggle('panel-hidden', !panelVisible);
  compassEl.classList.toggle('panel-hidden', !panelVisible);
  // Re-fit after transition
  setTimeout(() => {
    if (currentView === 'master') resetMapView();
    else updateMinimap();
  }, 320);
});

// Fullscreen
document.getElementById('fullscreenBtn').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

// Tab navigation
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => switchView(tab.dataset.view));
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') switchView('master');
  if (e.key === '+' || e.key === '=') {
    const vw = mapViewport.clientWidth / 2;
    const vh = mapViewport.clientHeight / 2;
    zoomTo(0.15, vw, vh);
  }
  if (e.key === '-') {
    const vw = mapViewport.clientWidth / 2;
    const vh = mapViewport.clientHeight / 2;
    zoomTo(-0.15, vw, vh);
  }
  if (e.key === '0') resetMapView();
});

// Resize handler
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (currentView === 'master') resetMapView();
    else updateMinimap();
  }, 150);
});

// ── Init ──
function init() {
  buildLegend();
  buildHotspots();

  // Wait for master image to load
  masterMapImg.addEventListener('load', () => {
    masterImgWidth = masterMapImg.naturalWidth;
    masterImgHeight = masterMapImg.naturalHeight;
    resetMapView();
    // Hide loading
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
      showToast('Kinawa world map loaded — click regions to explore');
    }, 400);
  });

  masterMapImg.addEventListener('error', () => {
    // Fallback if image doesn't load — still hide loading
    masterImgWidth = 1200;
    masterImgHeight = 800;
    resetMapView();
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
      showToast('Map images may require authorized access');
    }, 400);
  });

  // If already cached
  if (masterMapImg.complete && masterMapImg.naturalWidth) {
    masterImgWidth = masterMapImg.naturalWidth;
    masterImgHeight = masterMapImg.naturalHeight;
    resetMapView();
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
      showToast('Kinawa world map loaded — click regions to explore');
    }, 400);
  }
}

init();
