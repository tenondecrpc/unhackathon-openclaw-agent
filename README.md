# DevSecOps PR Checker

Sistema automatizado de verificación de seguridad para Pull Requests en GitHub con dashboard de métricas.

## 📁 Estructura del Proyecto

```
/
├── backend/          # API Node.js + OpenClaw Agent
├── frontend/         # React SPA + Auth0
├── docker-compose.yml
└── README.md
```

## 🚀 Inicio Rápido

### Backend (Docker)

```bash
cd backend
cp .env.example .env
# Editar .env con tus credenciales
```

Variables requeridas en `backend/.env`:
```bash
OPENROUTER_API_KEY=tu_key
COMPOSIO_API_KEY=tu_key
DATABASE_URL=postgresql://user:pass@postgres:5432/devsecops
PORT=8000
FRONTEND_URL=https://tu-app.amplifyapp.com
```

Ejecutar:
```bash
docker-compose up -d
```

### Frontend (AWS Amplify)

1. Push tu código a GitHub
2. Ir a AWS Amplify Console
3. Conectar repositorio
4. Configurar build settings (usa `amplify.yml`)
5. Agregar variables de entorno:
   - `VITE_AUTH0_DOMAIN`
   - `VITE_AUTH0_CLIENT_ID`
   - `VITE_API_URL` (URL de tu backend)
6. Deploy automático

### Desarrollo Local

```bash
# Backend
docker-compose up

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

## 🌐 URLs

- Frontend (desarrollo): http://localhost:3000
- Frontend (producción): https://tu-app.amplifyapp.com
- Backend API: http://localhost:8000 (desarrollo)
- Backend Health: http://localhost:8000/health

## 📚 Documentación

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
- [Setup Completo](./SETUP.md)

## 🔑 Credenciales Necesarias

### OpenRouter (LLM)
1. Crear cuenta en https://openrouter.ai
2. Obtener API key
3. Agregar a `backend/.env`

### Composio (GitHub)
1. Crear cuenta en https://platform.composio.dev
2. Obtener API key
3. Conectar GitHub: `composio add github`
4. Agregar a `backend/.env`

### Auth0 (Frontend)
1. Crear cuenta en https://auth0.com
2. Crear Single Page Application
3. Configurar Callback URLs: `http://localhost:3000/callback`
4. Agregar Domain y Client ID a `frontend/.env`

## 🎯 Funcionalidades

### Backend
- ✅ Análisis automático de PRs con IA
- ✅ Detección de vulnerabilidades
- ✅ API REST para métricas
- ✅ Webhook de GitHub
- ✅ Base de datos PostgreSQL

### Frontend
- ✅ Login con Auth0
- ✅ Dashboard con gráficos
- ✅ Métricas en tiempo real
- ✅ Tabla de detecciones
- ✅ Auto-refresh

## 🛠️ Stack Tecnológico

**Backend:**
- Node.js + TypeScript
- Express
- OpenRouter (Claude 3.5 Sonnet)
- Composio (GitHub integration)
- PostgreSQL

**Frontend:**
- React 18 + TypeScript
- Vite
- Auth0
- Recharts
- Axios
