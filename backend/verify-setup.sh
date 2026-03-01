#!/bin/bash

echo "🔍 Verificando configuración del sistema..."
echo ""

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar archivo .env
echo "1️⃣  Verificando archivo .env..."
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✅ Archivo .env encontrado${NC}"
    
    # Verificar variables importantes
    if grep -q "GITHUB_TOKEN=" backend/.env; then
        echo -e "${GREEN}✅ GITHUB_TOKEN configurado${NC}"
    else
        echo -e "${RED}❌ GITHUB_TOKEN no encontrado en .env${NC}"
    fi
    
    if grep -q "OPENROUTER_API_KEY=" backend/.env; then
        echo -e "${GREEN}✅ OPENROUTER_API_KEY configurado${NC}"
    else
        echo -e "${RED}❌ OPENROUTER_API_KEY no encontrado en .env${NC}"
    fi
    
    if grep -q "DATABASE_URL=" backend/.env; then
        echo -e "${GREEN}✅ DATABASE_URL configurado${NC}"
    else
        echo -e "${RED}❌ DATABASE_URL no encontrado en .env${NC}"
    fi
else
    echo -e "${RED}❌ Archivo .env no encontrado${NC}"
    echo -e "${YELLOW}💡 Copia .env.example a .env y configura las variables${NC}"
fi

echo ""

# Verificar dependencias
echo "2️⃣  Verificando dependencias..."
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✅ node_modules encontrado${NC}"
else
    echo -e "${RED}❌ node_modules no encontrado${NC}"
    echo -e "${YELLOW}💡 Ejecuta: cd backend && npm install${NC}"
fi

echo ""

# Verificar PostgreSQL
echo "3️⃣  Verificando conexión a PostgreSQL..."
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✅ psql instalado${NC}"
    
    # Intentar conectar (requiere DATABASE_URL en .env)
    if [ -f "backend/.env" ]; then
        source backend/.env
        if [ ! -z "$DATABASE_URL" ]; then
            if psql "$DATABASE_URL" -c "SELECT 1;" &> /dev/null; then
                echo -e "${GREEN}✅ Conexión a PostgreSQL exitosa${NC}"
                
                # Verificar tabla detections
                if psql "$DATABASE_URL" -c "SELECT * FROM detections LIMIT 1;" &> /dev/null; then
                    echo -e "${GREEN}✅ Tabla 'detections' existe${NC}"
                else
                    echo -e "${YELLOW}⚠️  Tabla 'detections' no encontrada${NC}"
                    echo -e "${YELLOW}💡 Se creará automáticamente al iniciar el servidor${NC}"
                fi
            else
                echo -e "${RED}❌ No se pudo conectar a PostgreSQL${NC}"
                echo -e "${YELLOW}💡 Verifica tu DATABASE_URL${NC}"
            fi
        fi
    fi
else
    echo -e "${YELLOW}⚠️  psql no instalado (opcional)${NC}"
fi

echo ""

# Verificar ngrok (para desarrollo local)
echo "4️⃣  Verificando herramientas de túnel (para desarrollo local)..."
TUNNEL_FOUND=false

if command -v cloudflared &> /dev/null; then
    echo -e "${GREEN}✅ cloudflared instalado (Recomendado)${NC}"
    TUNNEL_FOUND=true
fi

if command -v ngrok &> /dev/null; then
    echo -e "${GREEN}✅ ngrok instalado${NC}"
    TUNNEL_FOUND=true
fi

if command -v lt &> /dev/null; then
    echo -e "${GREEN}✅ localtunnel instalado${NC}"
    TUNNEL_FOUND=true
fi

if [ "$TUNNEL_FOUND" = false ]; then
    echo -e "${YELLOW}⚠️  No se encontró ninguna herramienta de túnel${NC}"
    echo -e "${YELLOW}💡 Para desarrollo local, instala una:${NC}"
    echo -e "${YELLOW}   - Cloudflare Tunnel: brew install cloudflare/cloudflare/cloudflared${NC}"
    echo -e "${YELLOW}   - LocalTunnel: npm install -g localtunnel${NC}"
    echo -e "${YELLOW}   - ngrok: brew install ngrok${NC}"
fi

echo ""

# Resumen
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 RESUMEN"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Próximos pasos:"
echo "1. Asegúrate de que todas las variables estén configuradas en .env"
echo "2. Inicia el servidor: cd backend && npm run dev"
echo "3. (Desarrollo local) Expone con ngrok: ngrok http 8000"
echo "4. Configura el webhook en GitHub con la URL de ngrok o tu servidor"
echo "5. Crea un PR de prueba en bulltrack-frontend"
echo ""
echo "📚 Lee CONFIGURACION_WEBHOOK_GITHUB.md para más detalles"
echo ""
