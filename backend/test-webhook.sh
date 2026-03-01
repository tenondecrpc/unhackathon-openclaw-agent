#!/bin/bash

# Script para probar el webhook localmente
# Simula un evento de Pull Request de GitHub

echo "🧪 Testing GitHub Webhook..."
echo ""

# URL del webhook (ajusta según tu configuración)
WEBHOOK_URL="${1:-http://localhost:8000/webhook/github}"

echo "📍 Webhook URL: $WEBHOOK_URL"
echo ""

# Verificar que el servidor esté corriendo
if [[ $WEBHOOK_URL == http://localhost:* ]]; then
    PORT=$(echo $WEBHOOK_URL | sed -n 's/.*:\([0-9]*\).*/\1/p')
    if ! curl -s "http://localhost:$PORT/health" > /dev/null 2>&1; then
        echo "❌ Error: El servidor no está corriendo en el puerto $PORT"
        echo "💡 Inicia el servidor: cd backend && npm run dev"
        exit 1
    fi
    echo "✅ Servidor corriendo"
    echo ""
fi

# Payload de ejemplo simulando un PR abierto
echo "📤 Enviando webhook de prueba..."
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -H "X-GitHub-Event: pull_request" \
  -d '{
    "action": "opened",
    "pull_request": {
      "number": 999,
      "html_url": "https://github.com/tenondecrpc/bulltrack-frontend/pull/999",
      "head": {
        "ref": "feature/test-webhook"
      }
    },
    "repository": {
      "name": "bulltrack-frontend",
      "full_name": "tenondecrpc/bulltrack-frontend",
      "owner": {
        "login": "tenondecrpc"
      }
    }
  }')

# Separar respuesta y código HTTP
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

echo ""
echo "📥 Respuesta del servidor:"
echo "Status: $HTTP_CODE"
echo "Body: $BODY"
echo ""

if [ "$HTTP_CODE" = "202" ]; then
    echo "✅ Webhook test exitoso!"
    echo "🔍 Revisa los logs del backend para ver el análisis en progreso."
    echo "💾 Verifica la base de datos: SELECT * FROM detections WHERE pr_number = 999;"
else
    echo "⚠️  Código de respuesta inesperado: $HTTP_CODE"
    echo "💡 Verifica que el servidor esté corriendo y configurado correctamente."
fi
