#!/bin/bash

# Script de inicio rápido para desarrollo local
# Ejecutar: ./quick-start.sh

set -e

echo " Service-OrgStructure - Quick Start"
echo "======================================"
echo ""

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado. Por favor instálalo primero."
    exit 1
fi

# Verificar Docker Compose (comando moderno)
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose no está disponible. Por favor actualiza Docker."
    exit 1
fi

echo " Docker y Docker Compose detectados"
echo ""

# Detener contenedores existentes
echo "🛑 Deteniendo contenedores existentes..."
docker compose down 2>/dev/null || true
echo ""

# Levantar servicios
echo "🐳 Levantando PostgreSQL y aplicación..."
docker compose up -d
echo ""

# Esperar a que PostgreSQL esté listo
echo "⏳ Esperando a que PostgreSQL esté listo..."
for i in {1..30}; do
    if docker compose exec -T postgres pg_isready -U postgres -d visor360_orgstructure &>/dev/null; then
        echo " PostgreSQL está listo"
        break
    fi
    echo -n "."
    sleep 1
done
echo ""

# Esperar a que la app esté lista
echo "⏳ Esperando a que la aplicación esté lista..."
for i in {1..60}; do
    if curl -4 -s http://localhost:3001/api/v1/units &>/dev/null; then
        echo " Aplicación lista"
        break
    fi
    echo -n "."
    sleep 1
done
echo ""

echo ""
echo " ¡Servicio iniciado correctamente!"
echo ""
echo "📚 Documentación API (Swagger):"
echo "   http://localhost:3001/api"
echo ""
echo "🗄️  PostgreSQL:"
echo "   Host: localhost:5432"
echo "   DB: visor360_orgstructure"
echo "   User: postgres"
echo "   Pass: postgres_dev_password"
echo ""
echo " Comandos útiles:"
echo "   • Ver logs:        docker compose logs -f app-dev"
echo "   • Ejecutar tests:  docker compose exec app-dev npm run test"
echo "   • Detener:         docker compose down"
echo ""
echo " Prueba rápida:"
echo "   curl http://localhost:3001/api/v1/units"
echo ""
