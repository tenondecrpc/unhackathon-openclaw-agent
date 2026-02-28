# DevSecOps Dashboard - Frontend

Dashboard SPA con React para visualizar métricas de seguridad de Pull Requests.

## Stack

- React 18
- TypeScript
- Vite
- Auth0 (autenticación)
- Recharts (gráficos)
- Axios

## Variables de Entorno

Copiar `.env.example` a `.env` y configurar:

```bash
VITE_AUTH0_DOMAIN=tu-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=tu_client_id
```

## Configuración Auth0

1. Crear aplicación en https://auth0.com
2. Tipo: Single Page Application
3. Configurar URLs:
   - Allowed Callback URLs: `http://localhost:3000/callback`
   - Allowed Logout URLs: `http://localhost:3000`
   - Allowed Web Origins: `http://localhost:3000`
4. Copiar Domain y Client ID al `.env`

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Abre http://localhost:3000

## Producción (AWS Amplify)

### Deploy Automático

1. Push código a GitHub
2. Conectar repo en AWS Amplify Console
3. Amplify detectará automáticamente `amplify.yml`
4. Configurar variables de entorno en Amplify:
   - `VITE_AUTH0_DOMAIN`
   - `VITE_AUTH0_CLIENT_ID`
   - `VITE_API_URL` (URL de tu backend)
5. Deploy automático en cada push

### Build Local

```bash
npm run build
npm run preview
```

## Características

- Login con Auth0
- Dashboard con métricas en tiempo real
- Gráficos de distribución por severidad
- Gráficos por categoría de detección
- Tabla de detecciones recientes
- Auto-refresh cada 30 segundos
