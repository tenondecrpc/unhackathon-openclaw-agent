# Guía de Deploy

## 🐳 Backend (Docker)

### Opción 1: Docker Compose (Desarrollo/Testing)

```bash
cd backend
cp .env.example .env
# Editar .env con credenciales reales

# Ejecutar
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Detener
docker-compose down
```

### Opción 2: Docker en Producción (EC2, VPS, etc.)

```bash
# Build
docker build -t devsecops-backend ./backend

# Run
docker run -d \
  --name devsecops-backend \
  -p 8000:8000 \
  --env-file ./backend/.env \
  devsecops-backend

# Con PostgreSQL externo
docker run -d \
  --name devsecops-backend \
  -p 8000:8000 \
  -e OPENROUTER_API_KEY=xxx \
  -e COMPOSIO_API_KEY=xxx \
  -e DATABASE_URL=postgresql://user:pass@host:5432/db \
  -e FRONTEND_URL=https://tu-app.amplifyapp.com \
  devsecops-backend
```

### Opción 3: AWS ECS/Fargate

1. Push imagen a ECR:
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin xxx.dkr.ecr.us-east-1.amazonaws.com
docker tag devsecops-backend:latest xxx.dkr.ecr.us-east-1.amazonaws.com/devsecops-backend:latest
docker push xxx.dkr.ecr.us-east-1.amazonaws.com/devsecops-backend:latest
```

2. Crear Task Definition en ECS
3. Configurar variables de entorno
4. Crear Service con Load Balancer

## ☁️ Frontend (AWS Amplify)

### Setup Inicial

1. **Push a GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Conectar en AWS Amplify**
   - Ir a AWS Amplify Console
   - Click "New app" > "Host web app"
   - Conectar GitHub
   - Seleccionar repositorio
   - Branch: `main`

3. **Configurar Build**
   - Amplify detectará automáticamente `amplify.yml`
   - O configurar manualmente:
     - Build command: `npm run build`
     - Base directory: `frontend`
     - Output directory: `dist`

4. **Variables de Entorno**
   
   En Amplify Console > App settings > Environment variables:
   ```
   VITE_AUTH0_DOMAIN=tu-tenant.auth0.com
   VITE_AUTH0_CLIENT_ID=tu_client_id
   VITE_API_URL=https://tu-backend-url.com
   ```

5. **Actualizar Auth0**
   
   En Auth0 Dashboard, agregar URLs de Amplify:
   - Allowed Callback URLs: `https://tu-app.amplifyapp.com/callback`
   - Allowed Logout URLs: `https://tu-app.amplifyapp.com`
   - Allowed Web Origins: `https://tu-app.amplifyapp.com`

6. **Deploy**
   - Click "Save and deploy"
   - Amplify construirá y deployará automáticamente
   - Cada push a `main` triggerea un nuevo deploy

### Custom Domain (Opcional)

1. En Amplify Console > Domain management
2. Add domain
3. Configurar DNS según instrucciones
4. Actualizar URLs en Auth0

## 🔄 CI/CD

### Backend
- Cada cambio requiere rebuild de imagen Docker
- Configurar GitHub Actions para auto-deploy:

```yaml
# .github/workflows/backend.yml
name: Deploy Backend
on:
  push:
    branches: [main]
    paths:
      - 'backend/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and push
        run: |
          docker build -t devsecops-backend ./backend
          # Push a tu registry
```

### Frontend
- Deploy automático con cada push a `main`
- Amplify maneja todo el CI/CD

## 🔒 Seguridad

### Backend
- Usar secretos para API keys (AWS Secrets Manager, etc.)
- Configurar CORS correctamente
- Usar HTTPS (Load Balancer con certificado SSL)

### Frontend
- Variables de entorno en Amplify (no en código)
- HTTPS automático con Amplify
- Configurar CSP headers

## 📊 Monitoreo

### Backend
```bash
# Ver logs
docker-compose logs -f backend

# Métricas
docker stats
```

### Frontend
- CloudWatch logs en Amplify Console
- Monitoring tab para métricas

## 🧪 Testing Pre-Deploy

### Backend
```bash
# Test local
docker-compose up
curl http://localhost:8000/health

# Test con DB
curl http://localhost:8000/api/metrics
```

### Frontend
```bash
cd frontend
npm run build
npm run preview
# Abrir http://localhost:4173
```

## 🚨 Rollback

### Backend
```bash
# Volver a versión anterior
docker-compose down
docker-compose up -d
```

### Frontend
- En Amplify Console > Deployments
- Click en deployment anterior
- "Redeploy this version"

## 💰 Costos Estimados

### Backend (AWS)
- EC2 t3.micro: ~$8/mes
- RDS PostgreSQL t3.micro: ~$15/mes
- ECS Fargate: ~$20/mes (0.25 vCPU, 0.5 GB)

### Frontend (AWS Amplify)
- Build minutes: 1000 gratis/mes
- Hosting: 15 GB gratis/mes
- Después: ~$0.15/GB

### Alternativas Gratuitas
- Backend: Railway, Render, Fly.io (tier gratuito)
- Frontend: Vercel, Netlify (tier gratuito)
- DB: Supabase, Neon (PostgreSQL gratuito)
