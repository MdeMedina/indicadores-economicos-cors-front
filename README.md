# Frontend Indicadores Económicos & Test de CORS

Frontend ligero, moderno y estilizado diseñado para consumir indicadores económicos (`mindicador.cl` o backend propio) y realizar pruebas de diagnóstico de **CORS**.

---

## 🚀 Inicio Rápido

1. Entra a la carpeta del proyecto:
   ```bash
   cd frontend
   ```

2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   (Abrirá la app en `http://localhost:5173`)

---

## ⚙️ Configuración del `.env`

Edita el archivo [`.env`](file://.env) en la raíz del frontend para apuntar a la URL de tu API o API Gateway:

```env
# URL de la API a consultar
VITE_API_URL=https://mindicador.cl/api
```

> **Nota:** También puedes cambiar la URL dinámicamente en tiempo real directamente desde la barra de entrada en la interfaz web.

---

## 🛡️ Diagnóstico y Solución de CORS

Si tu backend arroja error de CORS al hacer la petición desde el navegador, asegúrate de que tu servidor devuelva las siguientes cabeceras HTTP:

- `Access-Control-Allow-Origin: *` (o el origen exacto `http://localhost:5173`)
- `Access-Control-Allow-Methods: GET, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Accept`

---

## ✨ Características

- **Diagnóstico en tiempo real:** Muestra código de estado HTTP, latencia (ms), estado de CORS y fecha/hora.
- **Convertidor de Divisas Dinámico:** Convierte CLP a Dólar, Euro, UF, UTM y Bitcoin usando los datos activos.
- **Filtro / Búsqueda:** Búsqueda reactiva de indicadores por nombre, código o unidad de medida.
- **Visor JSON Raw:** Modal con opción para inspeccionar y copiar el payload JSON completo.
- **Modo Mock / Fallback:** Botón para cargar inmediatamente los datos de prueba offline si la API no está disponible.
