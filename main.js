// Modelo de datos de respaldo (Mock provisto por el usuario)
const MOCK_DATA = {
  "version": "1.7.0",
  "autor": "mindicador.cl",
  "fecha": "2026-08-12T23:00:00.000Z",
  "uf": {
    "codigo": "uf",
    "nombre": "Unidad de fomento (UF)",
    "unidad_medida": "Pesos",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 40848.74
  },
  "ivp": {
    "codigo": "ivp",
    "nombre": "Indice de valor promedio (IVP)",
    "unidad_medida": "Pesos",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 42270.61
  },
  "dolar": {
    "codigo": "dolar",
    "nombre": "Dólar observado",
    "unidad_medida": "Pesos",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 914.41
  },
  "dolar_intercambio": {
    "codigo": "dolar_intercambio",
    "nombre": "Dólar acuerdo",
    "unidad_medida": "Pesos",
    "fecha": "2014-11-13T03:00:00.000Z",
    "valor": 758.87
  },
  "euro": {
    "codigo": "euro",
    "nombre": "Euro",
    "unidad_medida": "Pesos",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 1055.05
  },
  "ipc": {
    "codigo": "ipc",
    "nombre": "Indice de Precios al Consumidor (IPC)",
    "unidad_medida": "Porcentaje",
    "fecha": "2025-12-01T03:00:00.000Z",
    "valor": -0.2
  },
  "utm": {
    "codigo": "utm",
    "nombre": "Unidad Tributaria Mensual (UTM)",
    "unidad_medida": "Pesos",
    "fecha": "2026-08-01T04:00:00.000Z",
    "valor": 71649
  },
  "imacec": {
    "codigo": "imacec",
    "nombre": "Imacec",
    "unidad_medida": "Porcentaje",
    "fecha": "2026-06-01T04:00:00.000Z",
    "valor": 2.4
  },
  "tpm": {
    "codigo": "tpm",
    "nombre": "Tasa Política Monetaria (TPM)",
    "unidad_medida": "Porcentaje",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 4.5
  },
  "libra_cobre": {
    "codigo": "libra_cobre",
    "nombre": "Libra de Cobre",
    "unidad_medida": "Dólar",
    "fecha": "2026-08-12T04:00:00.000Z",
    "valor": 6.5
  },
  "tasa_desempleo": {
    "codigo": "tasa_desempleo",
    "nombre": "Tasa de desempleo",
    "unidad_medida": "Porcentaje",
    "fecha": "2026-06-01T04:00:00.000Z",
    "valor": 9.44
  },
  "bitcoin": {
    "codigo": "bitcoin",
    "nombre": "Bitcoin",
    "unidad_medida": "Dólar",
    "fecha": "2026-08-09T04:00:00.000Z",
    "valor": 64854.72
  }
};

// URL obtenida desde .env (VITE_API_URL)
const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'https://mindicador.cl/api';

// Estado global de la aplicación
let currentData = null;
let activeIndicatorsList = [];

// Elementos del DOM
const apiUrlInput = document.getElementById('apiUrlInput');
const fetchDataBtn = document.getElementById('fetchDataBtn');
const useMockDataBtn = document.getElementById('useMockDataBtn');
const filterInput = document.getElementById('filterInput');

const connectionStatusBadge = document.getElementById('connectionStatusBadge');
const diagStatus = document.getElementById('diagStatus');
const diagLatency = document.getElementById('diagLatency');
const diagCors = document.getElementById('diagCors');
const diagTime = document.getElementById('diagTime');
const corsAlertBox = document.getElementById('corsAlertBox');

const metaSummarySection = document.getElementById('metaSummarySection');
const metaAuthor = document.getElementById('metaAuthor');
const metaVersion = document.getElementById('metaVersion');
const metaDate = document.getElementById('metaDate');
const metaCount = document.getElementById('metaCount');

const converterSection = document.getElementById('converterSection');
const converterAmount = document.getElementById('converterAmount');
const converterResults = document.getElementById('converterResults');

const indicatorsGrid = document.getElementById('indicatorsGrid');

const rawJsonModal = document.getElementById('rawJsonModal');
const toggleRawJsonBtn = document.getElementById('toggleRawJsonBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const rawJsonCode = document.getElementById('rawJsonCode');
const copyJsonBtn = document.getElementById('copyJsonBtn');

// Inicialización
function init() {
  apiUrlInput.value = DEFAULT_API_URL;
  setupEventListeners();
  
  // Realizar la primera consulta automáticamente con la URL de .env
  fetchIndicators(DEFAULT_API_URL);
}

// Configuración de listeners
function setupEventListeners() {
  fetchDataBtn.addEventListener('click', () => {
    const url = apiUrlInput.value.trim() || DEFAULT_API_URL;
    fetchIndicators(url);
  });

  apiUrlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const url = apiUrlInput.value.trim() || DEFAULT_API_URL;
      fetchIndicators(url);
    }
  });

  useMockDataBtn.addEventListener('click', () => {
    updateConnectionStatus('success', 'Datos Mock (Offline)');
    diagStatus.textContent = '200 OK (Mock Local)';
    diagLatency.textContent = '0 ms';
    diagCors.textContent = 'Simulado ✓';
    diagTime.textContent = new Date().toLocaleTimeString('es-CL');
    
    showCorsAlert('success', `
      <h4>✓ Datos de prueba cargados</h4>
      <p>Se ha renderizado el modelo de datos de prueba provisto. Puedes probar endpoints reales configurando <code>VITE_API_URL</code> en el archivo <code>.env</code>.</p>
    `);

    processAndRenderData(MOCK_DATA);
  });

  filterInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    renderFilteredIndicators(query);
  });

  converterAmount.addEventListener('input', updateConverter);

  toggleRawJsonBtn.addEventListener('click', () => {
    rawJsonModal.classList.remove('hidden');
  });

  closeModalBtn.addEventListener('click', () => {
    rawJsonModal.classList.add('hidden');
  });

  rawJsonModal.addEventListener('click', (e) => {
    if (e.target === rawJsonModal) {
      rawJsonModal.classList.add('hidden');
    }
  });

  copyJsonBtn.addEventListener('click', async () => {
    if (!currentData) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(currentData, null, 2));
      copyJsonBtn.textContent = '¡Copiado!';
      setTimeout(() => { copyJsonBtn.textContent = 'Copiar JSON'; }, 2000);
    } catch (err) {
      console.error('Error al copiar JSON:', err);
    }
  });
}

// Función para realizar la petición Fetch y diagnosticar CORS
async function fetchIndicators(url) {
  updateConnectionStatus('loading', 'Consultando API...');
  diagStatus.textContent = 'Petición en curso...';
  diagLatency.textContent = 'Calculando...';
  diagCors.textContent = 'Verificando...';
  diagTime.textContent = new Date().toLocaleTimeString('es-CL');
  corsAlertBox.classList.add('hidden');

  fetchDataBtn.disabled = true;
  const startTime = performance.now();

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);
    diagLatency.textContent = `${duration} ms`;
    diagStatus.textContent = `${response.status} ${response.statusText || ''}`;

    if (!response.ok) {
      throw new Error(`Error en servidor: HTTP ${response.status} (${response.statusText})`);
    }

    const data = await response.json();
    diagCors.textContent = 'Permitido (OK) ✓';
    updateConnectionStatus('success', 'Conectado ✓ (200 OK)');

    showCorsAlert('success', `
      <h4>✓ CORS superado y respuesta recibida exitosamente</h4>
      <p>La API en <code>${url}</code> respondió correctamente con las cabeceras CORS adecuadas permitiendo la lectura desde este origen (<code>${window.location.origin}</code>).</p>
    `);

    processAndRenderData(data);
  } catch (error) {
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);
    diagLatency.textContent = `${duration} ms`;
    diagStatus.textContent = 'Fallo de Red / CORS';
    diagCors.textContent = 'Bloqueado ✗';
    updateConnectionStatus('error', 'Error de Conexión / CORS');

    console.error('Fetch Error:', error);

    showCorsAlert('error', `
      <h4>⚠️ Posible Error de CORS o de Red detectado</h4>
      <p>Detalle del error: <strong>${error.message}</strong></p>
      <p style="margin-top: 8px;">Si tu backend no tiene habilitado CORS, el navegador bloquea la respuesta. Asegúrate de incluir en tu API:</p>
      <ul>
        <li><code>Access-Control-Allow-Origin: *</code> (o <code>${window.location.origin}</code>)</li>
        <li><code>Access-Control-Allow-Methods: GET, OPTIONS</code></li>
        <li><code>Access-Control-Allow-Headers: Content-Type, Accept</code></li>
      </ul>
      <p style="margin-top: 8px;"><button id="fallbackMockBtn" class="btn btn-sm btn-secondary">Cargar Mock para ver el diseño</button></p>
    `);

    const fallbackBtn = document.getElementById('fallbackMockBtn');
    if (fallbackBtn) {
      fallbackBtn.addEventListener('click', () => {
        useMockDataBtn.click();
      });
    }
  } finally {
    fetchDataBtn.disabled = false;
  }
}

// Procesa y renderiza la información de la respuesta
function processAndRenderData(data) {
  currentData = data;

  // Actualizar raw JSON view
  rawJsonCode.textContent = JSON.stringify(data, null, 2);

  // Metadatos
  metaAuthor.textContent = data.autor || 'Desconocido';
  metaVersion.textContent = data.version || '1.0';
  metaDate.textContent = data.fecha ? formatDate(data.fecha) : '-';

  // Extraer lista de indicadores
  activeIndicatorsList = [];
  for (const [key, val] of Object.entries(data)) {
    if (typeof val === 'object' && val !== null && 'codigo' in val && 'valor' in val) {
      activeIndicatorsList.push(val);
    }
  }

  metaCount.textContent = activeIndicatorsList.length;

  metaSummarySection.classList.remove('hidden');
  converterSection.classList.remove('hidden');

  renderFilteredIndicators(filterInput.value.toLowerCase().trim());
  updateConverter();
}

// Renderiza las tarjetas de indicadores filtradas
function renderFilteredIndicators(query = '') {
  if (!activeIndicatorsList.length) {
    indicatorsGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No se encontraron indicadores</h3>
      </div>
    `;
    return;
  }

  const filtered = activeIndicatorsList.filter(item => {
    return (
      (item.nombre && item.nombre.toLowerCase().includes(query)) ||
      (item.codigo && item.codigo.toLowerCase().includes(query)) ||
      (item.unidad_medida && item.unidad_medida.toLowerCase().includes(query))
    );
  });

  if (filtered.length === 0) {
    indicatorsGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>Sin resultados</h3>
        <p>No hay indicadores que coincidan con "<strong>${escapeHtml(query)}</strong>"</p>
      </div>
    `;
    return;
  }

  indicatorsGrid.innerHTML = filtered.map(item => {
    const formattedValue = formatValue(item.valor, item.unidad_medida);
    const formattedDate = formatDate(item.fecha);

    return `
      <article class="indicator-card" id="card-${item.codigo}">
        <div>
          <div class="card-top">
            <span class="card-code">${escapeHtml(item.codigo)}</span>
            <span class="card-unit">${escapeHtml(item.unidad_medida)}</span>
          </div>
          <h3 class="card-title" style="margin-top: 10px;">${escapeHtml(item.nombre)}</h3>
        </div>

        <div class="card-main-val">
          ${formattedValue}
        </div>

        <div class="card-bottom">
          <span>Fecha</span>
          <span class="card-date">${formattedDate}</span>
        </div>
      </article>
    `;
  }).join('');
}

// Actualiza los cálculos del convertidor de divisas
function updateConverter() {
  if (!currentData) return;
  const clp = parseFloat(converterAmount.value) || 0;

  const ufVal = currentData.uf?.valor;
  const dolarVal = currentData.dolar?.valor;
  const euroVal = currentData.euro?.valor;
  const utmVal = currentData.utm?.valor;
  const btcValUsd = currentData.bitcoin?.valor;

  let btcInClp = null;
  if (btcValUsd && dolarVal) {
    btcInClp = btcValUsd * dolarVal;
  }

  const conversions = [
    { label: 'Dólar (USD)', val: dolarVal ? (clp / dolarVal).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' USD' : 'N/A' },
    { label: 'Euro (EUR)', val: euroVal ? (clp / euroVal).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' EUR' : 'N/A' },
    { label: 'Unidad de Fomento (UF)', val: ufVal ? (clp / ufVal).toFixed(4) + ' UF' : 'N/A' },
    { label: 'UTM', val: utmVal ? (clp / utmVal).toFixed(4) + ' UTM' : 'N/A' },
    { label: 'Bitcoin (BTC)', val: btcInClp ? (clp / btcInClp).toFixed(8) + ' BTC' : 'N/A' }
  ];

  converterResults.innerHTML = conversions.map(c => `
    <div class="conv-item">
      <span class="conv-code">${c.label}</span>
      <span class="conv-val">${c.val}</span>
    </div>
  `).join('');
}

// Helpers de formateo
function formatValue(valor, unidad) {
  if (valor === undefined || valor === null) return '-';

  if (unidad === 'Pesos') {
    return '$ ' + Number(valor).toLocaleString('es-CL', { maximumFractionDigits: 2 });
  } else if (unidad === 'Dólar') {
    return 'US$ ' + Number(valor).toLocaleString('en-US', { maximumFractionDigits: 2 });
  } else if (unidad === 'Porcentaje') {
    return Number(valor).toLocaleString('es-CL', { maximumFractionDigits: 2 }) + ' %';
  }
  return Number(valor).toLocaleString('es-CL', { maximumFractionDigits: 4 });
}

function formatDate(isoStr) {
  if (!isoStr) return '-';
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return isoStr;
  }
}

function updateConnectionStatus(type, text) {
  connectionStatusBadge.className = `status-badge status-${type}`;
  connectionStatusBadge.querySelector('.status-text').textContent = text;
}

function showCorsAlert(type, htmlContent) {
  corsAlertBox.className = `cors-alert alert-${type}`;
  corsAlertBox.innerHTML = htmlContent;
  corsAlertBox.classList.remove('hidden');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Iniciar aplicación
init();
