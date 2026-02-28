# DevSecOps Agent - Backend

Agente OpenClaw para análisis automático de seguridad en Pull Requests de GitHub.

## Stack

- Node.js + TypeScript
- Express
- OpenRouter (Claude 3.5 Sonnet)
- Composio (GitHub integration)
- PostgreSQL

## Variables de Entorno

Copiar `.env.example` a `.env` y configurar:

```bash
# Obligatorias
OPENROUTER_API_KEY=sk-or-v1-xxxxx
COMPOSIO_API_KEY=xxxxx
DATABASE_URL=postgresql://user:pass@localhost:5432/devsecops

# Configuración
PORT=8000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development

# Opcionales (para webhooks de GitHub)
GITHUB_APP_ID=123456
GITHUB_PRIVATE_KEY_PATH=./github-app-key.pem
GITHUB_WEBHOOK_SECRET=tu_secret
```

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

## Producción

```bash
npm run build
npm start
```

## Endpoints

- `GET /health` - Health check
- `POST /webhook/github` - Webhook de GitHub
- `GET /api/metrics` - Métricas de detecciones

## Base de Datos

```bash
# Con Docker
docker run -d \
  -e POSTGRES_DB=devsecops \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=pass \
  -p 5432:5432 \
  postgres:15-alpine
```

La base de datos se inicializa automáticamente al arrancar el servidor.
