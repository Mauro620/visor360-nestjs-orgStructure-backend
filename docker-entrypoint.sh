#!/bin/sh

# Script de inicio con retry para conexión a PostgreSQL
# Espera a que PostgreSQL esté listo antes de ejecutar migraciones

set -e

echo "🔄 Esperando conexión a PostgreSQL..."

# Función de retry
wait_for_postgres() {
    max_attempts=30
    attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if npm run typeorm -- query "SELECT 1" -d src/database/typeorm.config.ts > /dev/null 2>&1; then
            echo " PostgreSQL está listo"
            return 0
        fi
        
        attempt=$((attempt + 1))
        echo "⏳ Intento $attempt/$max_attempts - Esperando PostgreSQL..."
        sleep 2
    done
    
    echo "❌ No se pudo conectar a PostgreSQL después de $max_attempts intentos"
    return 1
}

# Esperar conexión
if wait_for_postgres; then
    echo "🔧 Ejecutando migraciones..."
    npm run migration:run
    
    echo " Iniciando aplicación..."
    npm run start:dev
else
    echo "❌ Error: No se pudo iniciar la aplicación"
    exit 1
fi
