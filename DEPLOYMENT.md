# Guía de Despliegue - Service-OrgStructure

##  Tabla de Contenidos

1. [Desarrollo Local](#desarrollo-local)
2. [Testing y Calidad](#testing-y-calidad)
3. [Producción en Azure](#producción-en-azure)
4. [Verificación y Pruebas](#verificación-y-pruebas)

---

## 🛠️ Desarrollo Local

### Requisitos Previos

- Docker y Docker Compose instalados
- Node.js 20+ (opcional, para desarrollo sin Docker)
- Git

### Opción 1: Docker Compose (Recomendado)

#### 1. Clonar y Configurar

```bash
cd services/orgStructure_service
```

#### 2. Levantar Entorno de Desarrollo

```bash
# Iniciar PostgreSQL y la aplicación en modo desarrollo
docker-compose up -d

# Ver logs
docker-compose logs -f app-dev
```

Esto levanta:
-  **PostgreSQL** en `localhost:5432`
-  **App (Hot-Reload)** en `http://localhost:3001`
-  Migraciones automáticas al iniciar

#### 3. Verificar

```bash
# Swagger API
open http://localhost:3001/api

# Health check
curl http://localhost:3001/api/v1/units
```

#### 4. Detener

```bash
docker-compose down

# Detener y eliminar volúmenes (datos de BD)
docker-compose down -v
```

### Opción 2: Sin Docker (Desarrollo Nativo)

#### 1. Instalar Dependencias

```bash
npm install
```

#### 2. PostgreSQL Local

```bash
# Instalar PostgreSQL
# macOS: brew install postgresql@15
# Ubuntu: sudo apt install postgresql-15

# Crear base de datos
psql -U postgres
CREATE DATABASE visor360_orgstructure;
CREATE SCHEMA orgstructure;
\q
```

#### 3. Configurar `.env`

```bash
cp .env.example .env
```

Editar `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=tu_password
DB_NAME=visor360_orgstructure
DB_SCHEMA=orgstructure
```

#### 4. Ejecutar Migraciones

```bash
npm run migration:run
```

#### 5. Iniciar Aplicación

```bash
# Modo desarrollo (hot-reload)
npm run start:dev

# Modo debug
npm run start:debug
```

---

##  Testing y Calidad

### Tests Unitarios

```bash
# Ejecutar todos los tests
npm run test

# Tests con watch mode
npm run test:watch

# Coverage
npm run test:cov
```

**Resultado esperado**:
```
Test Suites: 2 passed, 2 total
Tests:       18 passed, 18 total
Coverage:    >80%
```

### Análisis con SonarQube

#### 1. Iniciar SonarQube

```bash
# Levantar SonarQube con PostgreSQL
docker-compose --profile testing up -d sonarqube

# Esperar que inicie (1-2 minutos)
docker-compose logs -f sonarqube
```

Acceder: `http://localhost:9000`
- Usuario: `admin`
- Contraseña: `admin` (cambiar en primer login)

#### 2. Crear Proyecto en SonarQube

1. Login en `http://localhost:9000`
2. Crear nuevo proyecto:
   - Project key: `orgstructure-service`
   - Display name: `OrgStructure Service`
3. Setup > Locally
4. Generar token
5. Copiar comando de análisis

#### 3. Ejecutar Análisis

```bash
# Generar reporte de coverage
npm run test:cov

# Instalar sonar-scanner
npm install -g sonarqube-scanner

# Ejecutar análisis
sonar-scanner \
  -Dsonar.projectKey=orgstructure-service \
  -Dsonar.sources=src \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=<tu-token> \
  -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
  -Dsonar.typescript.lcov.reportPaths=coverage/lcov.info \
  -Dsonar.coverage.exclusions=**/*.spec.ts,**/*.module.ts,**/*.dto.ts,**/main.ts
```

#### 4. Verificar Resultados

Navegar a `http://localhost:9000/dashboard?id=orgstructure-service`

**Métricas esperadas**:
- Coverage: >80%
- Bugs: 0
- Vulnerabilities: 0
- Code Smells: <5
- Duplications: <3%

### Herramientas Adicionales (Opcional)

#### pgAdmin - Gestión de Base de Datos

```bash
# Levantar pgAdmin
docker-compose --profile tools up -d pgadmin
```

Acceder: `http://localhost:5050`
- Email: `admin@visor360.local`
- Password: `admin`

**Conectar a PostgreSQL**:
1. Add New Server
2. Name: `OrgStructure Local`
3. Connection:
   - Host: `postgres` (dentro de Docker) o `localhost` (desde host)
   - Port: `5432`
   - Database: `visor360_orgstructure`
   - Username: `postgres`
   - Password: `postgres_dev_password`

---

##  Producción en Azure

### Arquitectura de Producción

```
Azure Container Registry (ACR)
    ↓
Azure Container Instances / App Service
    ↓
Azure Database for PostgreSQL
```

### 1. Preparar Base de Datos en Azure

#### Crear Azure Database for PostgreSQL

```bash
# Via Azure CLI
az postgres flexible-server create \
  --resource-group visor360-rg \
  --name visor360-orgstructure-db \
  --location eastus \
  --admin-user adminuser \
  --admin-password <SecurePassword123!> \
  --sku-name Standard_B2s \
  --tier Burstable \
  --version 15

# Crear base de datos
az postgres flexible-server db create \
  --resource-group visor360-rg \
  --server-name visor360-orgstructure-db \
  --database-name visor360_orgstructure

# Configurar firewall (permitir servicios Azure)
az postgres flexible-server firewall-rule create \
  --resource-group visor360-rg \
  --name visor360-orgstructure-db \
  --rule-name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```

**Connection String**:
```
Server: visor360-orgstructure-db.postgres.database.azure.com
Port: 5432
Database: visor360_orgstructure
User: adminuser
Password: <SecurePassword123!>
SSL Mode: require
```

#### Ejecutar Migraciones en Azure DB

```bash
# Configurar variables de entorno para Azure DB
export DB_HOST=visor360-orgstructure-db.postgres.database.azure.com
export DB_PORT=5432
export DB_USER=adminuser
export DB_PASS=<SecurePassword123!>
export DB_NAME=visor360_orgstructure
export DB_SCHEMA=orgstructure

# Ejecutar migraciones
npm run migration:run
```

### 2. Construir y Publicar Imagen Docker

#### Opción A: Azure Container Registry (ACR)

```bash
# Crear ACR
az acr create \
  --resource-group visor360-rg \
  --name visor360acr \
  --sku Basic

# Login en ACR
az acr login --name visor360acr

# Build y push
docker build -t orgstructure-service:latest .
docker tag orgstructure-service:latest visor360acr.azurecr.io/orgstructure-service:latest
docker push visor360acr.azurecr.io/orgstructure-service:latest

# Verificar
az acr repository list --name visor360acr --output table
```

#### Opción B: Docker Hub

```bash
# Login
docker login

# Build y push
docker build -t <tu-usuario>/orgstructure-service:latest .
docker push <tu-usuario>/orgstructure-service:latest
```

### 3. Desplegar en Azure

#### Opción A: Azure Container Instances (ACI)

```bash
# Crear container instance
az container create \
  --resource-group visor360-rg \
  --name orgstructure-service \
  --image visor360acr.azurecr.io/orgstructure-service:latest \
  --cpu 1 \
  --memory 1.5 \
  --registry-login-server visor360acr.azurecr.io \
  --registry-username $(az acr credential show --name visor360acr --query username -o tsv) \
  --registry-password $(az acr credential show --name visor360acr --query passwords[0].value -o tsv) \
  --dns-name-label orgstructure-api \
  --ports 3001 \
  --environment-variables \
    NODE_ENV=production \
    PORT=3001 \
    API_PREFIX=api/v1 \
    DB_HOST=visor360-orgstructure-db.postgres.database.azure.com \
    DB_PORT=5432 \
    DB_USER=adminuser \
    DB_NAME=visor360_orgstructure \
    DB_SCHEMA=orgstructure \
    LOG_LEVEL=info \
  --secure-environment-variables \
    DB_PASS=<SecurePassword123!>

# Verificar
az container show \
  --resource-group visor360-rg \
  --name orgstructure-service \
  --query "{FQDN:ipAddress.fqdn,ProvisioningState:provisioningState}" \
  --out table
```

**URL del servicio**: `http://orgstructure-api.<region>.azurecontainer.io:3001`

#### Opción B: Azure App Service

```bash
# Crear App Service Plan
az appservice plan create \
  --name visor360-plan \
  --resource-group visor360-rg \
  --is-linux \
  --sku B1

# Crear Web App
az webapp create \
  --resource-group visor360-rg \
  --plan visor360-plan \
  --name orgstructure-service-app \
  --deployment-container-image-name visor360acr.azurecr.io/orgstructure-service:latest

# Configurar variables de entorno
az webapp config appsettings set \
  --resource-group visor360-rg \
  --name orgstructure-service-app \
  --settings \
    NODE_ENV=production \
    PORT=3001 \
    API_PREFIX=api/v1 \
    DB_HOST=visor360-orgstructure-db.postgres.database.azure.com \
    DB_PORT=5432 \
    DB_USER=adminuser \
    DB_PASS=<SecurePassword123!> \
    DB_NAME=visor360_orgstructure \
    DB_SCHEMA=orgstructure \
    LOG_LEVEL=info

# Habilitar logging
az webapp log config \
  --resource-group visor360-rg \
  --name orgstructure-service-app \
  --docker-container-logging filesystem

# Ver logs
az webapp log tail \
  --resource-group visor360-rg \
  --name orgstructure-service-app
```

**URL del servicio**: `https://orgstructure-service-app.azurewebsites.net`

### 4. Configurar CI/CD (GitHub Actions)

Crear `.github/workflows/azure-deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Login to ACR
        uses: azure/docker-login@v1
        with:
          login-server: visor360acr.azurecr.io
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}
      
      - name: Build and push
        run: |
          docker build -t visor360acr.azurecr.io/orgstructure-service:${{ github.sha }} .
          docker push visor360acr.azurecr.io/orgstructure-service:${{ github.sha }}
      
      - name: Deploy to ACI
        uses: azure/aci-deploy@v1
        with:
          resource-group: visor360-rg
          dns-name-label: orgstructure-api
          image: visor360acr.azurecr.io/orgstructure-service:${{ github.sha }}
          name: orgstructure-service
          location: eastus
```

---

##  Verificación y Pruebas

### 1. Verificar Salud del Servicio

```bash
# Health check
curl http://localhost:3001/api/v1/units

# Swagger UI
open http://localhost:3001/api
```

### 2. Probar Endpoints Clave

#### Crear Unidad

```bash
curl -X POST http://localhost:3001/api/v1/units \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AGN-001",
    "name": "Dirección General",
    "act_admin_source": "Resolución 123-2024"
  }'
```

**Respuesta esperada**:
```json
{
  "id": "uuid-generado",
  "code": "AGN-001",
  "current_name": "Dirección General",
  "status": "ACTIVE",
  "created_at": "2024-11-28T..."
}
```

#### Renombrar Unidad (Versionamiento)

```bash
curl -X PUT http://localhost:3001/api/v1/units/{unit-id}/rename \
  -H "Content-Type: application/json" \
  -d '{
    "new_name": "Dirección Ejecutiva",
    "act_admin_source": "Resolución 456-2024"
  }'
```

#### Verificar Historial

```bash
curl http://localhost:3001/api/v1/units/{unit-id}/history
```

**Respuesta esperada**:
```json
[
  {
    "id": "uuid-2",
    "valid_name": "Dirección Ejecutiva",
    "start_date": "2024-11-28T15:30:00Z",
    "end_date": null
  },
  {
    "id": "uuid-1",
    "valid_name": "Dirección General",
    "start_date": "2024-11-28T10:00:00Z",
    "end_date": "2024-11-28T15:30:00Z"
  }
]
```

### 3. Verificar Base de Datos

```bash
# Conectar a PostgreSQL
docker exec -it orgstructure-postgres-dev psql -U postgres -d visor360_orgstructure

# Verificar esquema
\dt orgstructure.*

# Ver unidades
SELECT * FROM orgstructure.administrative_units;

# Ver historial de validez
SELECT * FROM orgstructure.unit_validity ORDER BY start_date DESC;
```

### 4. Monitoreo de Performance

```bash
# Logs en tiempo real
docker-compose logs -f app-dev

# Stats del contenedor
docker stats orgstructure-app-dev
```

### 5. Pruebas de Carga (Opcional)

```bash
# Instalar artillery
npm install -g artillery

# Crear archivo artillery-test.yml
cat > artillery-test.yml << EOF
config:
  target: 'http://localhost:3001'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Get current context"
    flow:
      - get:
          url: "/api/v1/assignments/users/test-user-id/current-context"
EOF

# Ejecutar prueba
artillery run artillery-test.yml
```

---

## 🔧 Troubleshooting

### Problema: Contenedor no inicia

```bash
# Ver logs
docker-compose logs app-dev

# Verificar conexión a BD
docker-compose exec postgres psql -U postgres -d visor360_orgstructure -c "SELECT 1"
```

### Problema: Migraciones fallan

```bash
# Ejecutar migraciones manualmente
docker-compose exec app-dev npm run migration:run

# Revertir última migración
docker-compose exec app-dev npm run migration:revert
```

### Problema: Puerto ocupado

```bash
# Cambiar puerto en docker-compose.yml
ports:
  - "3002:3001"  # En lugar de 3001:3001
```

---

##  Checklist de Deployment

### Desarrollo Local
- [ ] Docker Compose levantado
- [ ] Migraciones ejecutadas
- [ ] Tests pasando
- [ ] Swagger accesible
- [ ] CRUD funcional

### Testing
- [ ] Tests unitarios >80% coverage
- [ ] SonarQube analysis ejecutado
- [ ] 0 bugs críticos
- [ ] 0 vulnerabilidades

### Producción
- [ ] Azure Database creada
- [ ] Migraciones ejecutadas en Azure DB
- [ ] Imagen Docker construida
- [ ] Imagen publicada en ACR
- [ ] Container desplegado
- [ ] Variables de entorno configuradas
- [ ] Health check funcionando
- [ ] Endpoints probados en producción
- [ ] Logging configurado
- [ ] Monitoring activo

---

**Última actualización**: Noviembre 2025  
**Mantenido por**: Equipo Visor360
