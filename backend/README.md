# DevSecOps Agent - Backend

Agente OpenClaw para análisis automático de seguridad en Pull Requests de GitHub.

## Stack

- Node.js + TypeScript
- Express
- OpenRouter (Claude 3.5 Sonnet)
- Octokit (GitHub API oficial)
- PostgreSQL

## Variables de Entorno

Copiar `.env.example` a `.env` y configurar:

```bash
# Obligatorias
OPENROUTER_API_KEY=sk-or-v1-xxxxx
GITHUB_TOKEN=ghp_xxxxx
DATABASE_URL=postgresql://user:pass@postgres:5432/devsecops

# Configuración
PORT=8000
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

Para obtener un GitHub Token:
1. Ve a GitHub Settings > Developer settings > Personal access tokens > Tokens (classic)
2. Genera un nuevo token con permisos: `repo`, `write:discussion`
3. Copia el token y úsalo como `GITHUB_TOKEN`

## Instalación

```bash
npm install --legacy-peer-deps
```

## Desarrollo

```bash
# Con Docker Compose (recomendado)
docker-compose up

# O manualmente
npm run dev
```

## Producción

```bash
npm run build
npm start
```

## Docker

```bash
# Build
docker build -t devsecops-backend .

# Run
docker run -p 8000:8000 --env-file .env devsecops-backend
```

## Endpoints

- `GET /health` - Health check
- `POST /webhook/github` - Webhook de GitHub
- `GET /api/metrics` - Métricas de detecciones

## Base de Datos

```bash
# Con Docker Compose (incluido)
docker-compose up postgres

# O manualmente
docker run -d \
  -e POSTGRES_DB=devsecops \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=pass \
  -p 5432:5432 \
  postgres:15-alpine
```

La base de datos se inicializa automáticamente al arrancar el servidor.

## Notas

- Usa `--legacy-peer-deps` al instalar dependencias debido a conflictos de versiones de zod
- El análisis de PRs obtiene los archivos reales del PR usando la API de GitHub
- Requiere un GitHub Token con permisos de `repo` para leer PRs y comentar
- Los comentarios se publican automáticamente cuando se detectan issues críticos/altos
