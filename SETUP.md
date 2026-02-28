# Guía de Setup Completa

## 📋 Prerequisitos

- Node.js 20+
- Docker (opcional)
- Cuenta en OpenRouter
- Cuenta en Composio
- Cuenta en Auth0

## 🔧 Setup Paso a Paso

### 1. Clonar Proyecto

```bash
git clone <tu-repo>
cd devsecops-pr-checker
```

### 2. Setup Backend

#### Instalar Dependencias
```bash
cd backend
npm install
```

#### Configurar Variables de Entorno
```bash
cp .env.example .env
```

Editar `backend/.env`:
```bash
# OpenRouter - Obtener en https://openrouter.ai/keys
OPENROUTER_API_KEY=sk-or-v1-xxxxx

# Composio - Obtener en https://platform.composio.dev/settings
COMPOSIO_API_KEY=xxxxx

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/devsecops

# Config
PORT=8000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

#### Conectar GitHub con Composio
```bash
npm install -g composio-core
composio login
composio add github
```

### 3. Setup Frontend

#### Instalar Dependencias
```bash
cd frontend
npm install
```

#### Configurar Auth0

1. Ir a https://auth0.com y crear cuenta
2. Crear nueva aplicación:
   - Applications > Create Application
   - Name: DevSecOps Dashboard
   - Type: Single Page Application
3. Configurar en Settings:
   - Allowed Callback URLs: `http://localhost:3000/callback`
   - Allowed Logout URLs: `http://localhost:3000`
   - Allowed Web Origins: `http://localhost:3000`
4. Guardar cambios

#### Configurar Variables de Entorno
```bash
cp .env.example .env
```

Editar `frontend/.env`:
```bash
VITE_AUTH0_DOMAIN=tu-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=tu_client_id_de_auth0
```

### 4. Setup Base de Datos

#### Opción A: Docker (Recomendado)
```bash
docker run -d \
  --name devsecops-db \
  -e POSTGRES_DB=devsecops \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=pass \
  -p 5432:5432 \
  postgres:15-alpine
```

#### Opción B: PostgreSQL Local
```bash
# Instalar PostgreSQL
brew install postgresql  # macOS

# Crear base de datos
createdb devsecops
```

### 5. Ejecutar Proyecto

#### Opción A: Docker Compose (Todo junto)
```bash
# Desde la raíz
docker-compose up
```

#### Opción B: Manual (Desarrollo)
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 6. Verificar

1. Backend: http://localhost:8000/health
2. Frontend: http://localhost:3000
3. Login con Auth0
4. Ver dashboard vacío (sin datos aún)

## 🔗 Setup GitHub Webhook (Opcional)

Para recibir eventos de PRs automáticamente:

### 1. Exponer Backend Públicamente

```bash
# Instalar ngrok
brew install ngrok

# Exponer puerto 8000
ngrok http 8000

# Copiar URL HTTPS (ej: https://abc123.ngrok.io)
```

### 2. Crear GitHub App

1. GitHub Settings > Developer settings > GitHub Apps
2. New GitHub App
3. Configurar:
   - Name: DevSecOps PR Checker
   - Homepage URL: `http://localhost:3000`
   - Webhook URL: `https://tu-url.ngrok.io/webhook/github`
   - Webhook Secret: generar uno aleatorio
4. Permisos:
   - Pull requests: Read & Write
   - Contents: Read
   - Issues: Read & Write
5. Subscribe to events:
   - Pull request
6. Create GitHub App

### 3. Generar Private Key

1. En tu GitHub App, scroll down
2. Generate a private key
3. Guardar archivo `.pem` en `backend/`

### 4. Instalar GitHub App

1. Install App
2. Seleccionar repositorio de prueba

### 5. Actualizar Backend .env

```bash
GITHUB_APP_ID=123456
GITHUB_PRIVATE_KEY_PATH=./github-app-key.pem
GITHUB_WEBHOOK_SECRET=tu_secret
```

### 6. Probar

1. Crear PR en tu repo
2. Ver análisis automático en comentarios
3. Ver métricas en dashboard

## 🧪 Probar Sin Webhook

Puedes probar el análisis manualmente:

```bash
curl -X POST http://localhost:8000/webhook/github \
  -H "Content-Type: application/json" \
  -H "X-GitHub-Event: pull_request" \
  -d '{
    "action": "opened",
    "pull_request": {
      "number": 1,
      "html_url": "https://github.com/user/repo/pull/1",
      "head": { "ref": "feature-branch" }
    },
    "repository": {
      "name": "test-repo",
      "owner": { "login": "username" }
    }
  }'
```

## ❗ Troubleshooting

### Backend no conecta a DB
```bash
# Verificar PostgreSQL
docker ps | grep postgres

# Ver logs
docker logs devsecops-db
```

### Frontend no redirige Auth0
- Verificar URLs en Auth0 dashboard
- Deben ser exactamente `http://localhost:3000`

### Composio no conecta GitHub
```bash
composio logout
composio login
composio add github
```

### Error de CORS
- Verificar `FRONTEND_URL` en backend/.env
- Debe ser `http://localhost:3000`

## 📚 Recursos

- [OpenRouter Docs](https://openrouter.ai/docs)
- [Composio Docs](https://docs.composio.dev)
- [Auth0 Docs](https://auth0.com/docs)
- [GitHub Apps](https://docs.github.com/en/apps)
