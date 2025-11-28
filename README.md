# Service-OrgStructure

Microservicio de **Estructura Organizacional con Historicidad Completa** para el sistema SGDEA Visor360 de la Alcaldía de Medellín.

##  Descripción

Este servicio es la **fuente de verdad** para:
- Estructura jerárquica de unidades administrativas
- Ubicación y traslado de funcionarios
- Historial completo de cambios organizacionales

###  Característica Crítica: Historicidad

**No se sobrescriben datos, se versionan en el tiempo.**

Este servicio implementa un modelo de datos temporal que garantiza:
-  Trazabilidad completa de todos los cambios
-  Auditoría de quién fue trasladado cuándo y adónde
-  Consultas históricas: "¿Dónde trabajaba Juan el 15 de marzo de 2023?"
-  Cumplimiento normativo (requisitos de auditoría pública)

## 🏗️ Stack Tecnológico

```json
{
  "framework": "NestJS 11.x",
  "lenguaje": "TypeScript 5.7",
  "servidor": "Fastify",
  "base_de_datos": "PostgreSQL",
  "orm": "TypeORM 0.3",
  "validación": "class-validator",
  "documentación": "Swagger/OpenAPI",
  "testing": "Jest"
}
```

## 📐 Arquitectura

### Modelo de Datos Temporal

#### AdministrativeUnit (Tabla Maestra)
Registro permanente de la unidad administrativa.

```typescript
{
  id: UUID,
  code: string,              // Código único (ej: "AGN-001")
  current_name: string,      // Nombre actual (denormalizado)
  parent_unit_id: UUID,      // Árbol jerárquico
  status: ENUM               // ACTIVE | INACTIVE | ARCHIVED
}
```

#### UnitValidity (Tabla Histórica) 
Versiones del nombre de la unidad en el tiempo.

```typescript
{
  id: UUID,
  unit_id: UUID,
  valid_name: string,        // Nombre durante este período
  start_date: timestamp,     // Cuándo empezó a tener este nombre
  end_date: timestamp,       // Cuándo terminó (NULL = actual)
  act_admin_source: string   // "Resolución 123-2024"
}
```

**Reglas de Negocio:**
- Solo **UN** registro por unidad puede tener `end_date = NULL` (versión actual)
- **NUNCA** se hace UPDATE al nombre, solo INSERT de nueva validez
- Para renombrar: cerrar validez actual (end_date = NOW) y crear nueva

#### UserPositionAssignment (Tabla Histórica) 
Asignaciones de funcionarios a unidades.

```typescript
{
  id: UUID,
  user_id: UUID,             // Usuario (del servicio Auth)
  unit_id: UUID,             // Unidad donde trabaja
  position_id: UUID,         // Cargo funcional
  start_date: timestamp,     // Cuándo inició en esta unidad
  end_date: timestamp,       // Cuándo terminó (NULL = actual)
  is_unit_head: boolean      // ¿Es jefe de la unidad?
}
```

**Reglas de Negocio:**
- Solo **UN** registro por usuario puede tener `end_date = NULL` (asignación actual)
- **NUNCA** se hace UPDATE a una asignación, solo INSERT de nueva
- Para trasladar: cerrar asignación actual (end_date = NOW) y crear nueva
- Constraint de BD: `UNIQUE (user_id) WHERE end_date IS NULL`

### Diagrama Entidad-Relación

```mermaid
erDiagram
    ADMINISTRATIVE_UNIT ||--o{ UNIT_VALIDITY : "tiene historial"
    ADMINISTRATIVE_UNIT ||--o{ USER_POSITION_ASSIGNMENT : "tiene funcionarios"
    ADMINISTRATIVE_UNIT ||--o{ ADMINISTRATIVE_UNIT : "contiene hijos"
    USER_REFERENCE ||--o{ USER_POSITION_ASSIGNMENT : "tiene asignaciones"
    FUNCTIONAL_POSITION ||--o{ USER_POSITION_ASSIGNMENT : "usado en"

    ADMINISTRATIVE_UNIT {
        uuid id PK
        string code UK
        string current_name
        uuid parent_unit_id FK
        enum status
    }

    UNIT_VALIDITY {
        uuid id PK
        uuid unit_id FK
        string valid_name
        timestamp start_date
        timestamp end_date "NULL = actual"
        string act_admin_source
    }

    USER_POSITION_ASSIGNMENT {
        uuid id PK
        uuid user_id FK
        uuid unit_id FK
        uuid position_id FK
        timestamp start_date
        timestamp end_date "NULL = actual"
        boolean is_unit_head
    }
```

##  Instalación y Despliegue

### Quick Start (Docker) ⚡

**Inicio más rápido** para desarrollo local:

```bash
# Ejecutar script de inicio rápido
./quick-start.sh
```

Esto levanta:
-  PostgreSQL en Docker
-  Aplicación con hot-reload
-  Migraciones automáticas
-  Swagger en http://localhost:3001/api

### Requisitos Previos

- **Desarrollo Local**: Docker y Docker Compose
- **Producción**: Azure (Container Instances/App Service + Azure Database)
- Node.js 20+ (opcional, para desarrollo sin Docker)


### Opción 1: Docker Compose (Recomendado para Desarrollo)

#### Inicio Rápido

```bash
# Levantar todo el entorno
docker-compose up -d

# Ver logs
docker-compose logs -f app-dev

# Detener
docker-compose down
```

Servicios disponibles:
- **API**: http://localhost:3001/api/v1
- **Swagger**: http://localhost:3001/api
- **PostgreSQL**: localhost:5432

#### Con Herramientas Adicionales

```bash
# Levantar con SonarQube
docker-compose --profile testing up -d

# Levantar con pgAdmin
docker-compose --profile tools up -d

# Levantar todo
docker-compose --profile testing --profile tools up -d
```

### Opción 2: Instalación Manual (Sin Docker)

#### 1. Instalar Dependencias

```bash
npm install
```

#### 2. Configurar PostgreSQL Local

```bash
# Instalar PostgreSQL
# macOS: brew install postgresql@15
# Ubuntu: sudo apt install postgresql-15

# Crear base de datos
psql -U postgres
CREATE DATABASE visor360_orgstructure;
CREATE SCHEMA orgstructure;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\q
```

#### 3. Configurar Variables de Entorno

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

### Opción 3: Producción en Azure

Para despliegue en Azure con Azure Database for PostgreSQL, ver **[DEPLOYMENT.md](./DEPLOYMENT.md)** con guía completa de:

-  Configuración de Azure Database for PostgreSQL
-  Build y publicación de imagen Docker en ACR
-  Despliegue en Azure Container Instances
-  Despliegue en Azure App Service
-  Configuración de CI/CD con GitHub Actions
-  Verificación y pruebas en producción

**Quick Start para Producción**:

```bash
# 1. Build imagen
docker build -t orgstructure-service:latest .

# 2. Tag para Azure Container Registry
docker tag orgstructure-service:latest <registry>.azurecr.io/orgstructure-service:latest

# 3. Push a ACR
docker push <registry>.azurecr.io/orgstructure-service:latest

# 4. Deploy en Azure (ver DEPLOYMENT.md para detalles)
```

**Variables de entorno para producción** (ver `.env.production`):
```env
DB_HOST=<servidor>.postgres.database.azure.com
DB_USER=<admin>@<servidor>
DB_PASS=<password-seguro>
```

---

El servicio estará disponible en:
- **Local**: `http://localhost:3001/api/v1`
- **Swagger**: `http://localhost:3001/api`
- **Azure**: `https://<app-name>.azurewebsites.net` o URL de ACI

## 📚 API Endpoints

### Unidades Administrativas

```
POST   /api/v1/units                  Crear unidad
PUT    /api/v1/units/:id/rename       Renombrar unidad (versiona)
GET    /api/v1/units/:id/history      Obtener historial de nombres
GET    /api/v1/units/tree             Obtener árbol jerárquico
GET    /api/v1/units/:id              Obtener unidad por ID
GET    /api/v1/units                  Listar todas las unidades
```

### Asignaciones de Funcionarios

```
POST   /api/v1/assignments/transfer                Trasladar funcionario
GET    /api/v1/assignments/users/:id/current-context   Contexto actual (<50ms)
GET    /api/v1/assignments/users/:id/history      Historial de traslados
GET    /api/v1/assignments/units/:id/assignments  Funcionarios de unidad
```

### Cargos Funcionales

```
POST   /api/v1/positions              Crear cargo
GET    /api/v1/positions              Listar cargos
GET    /api/v1/positions/:id          Obtener cargo
PUT    /api/v1/positions/:id          Actualizar cargo
DELETE /api/v1/positions/:id          Eliminar cargo
```

## 💡 Ejemplos de Uso

### Crear Unidad

```bash
curl -X POST http://localhost:3001/api/v1/units \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AGN-001",
    "name": "Dirección General",
    "act_admin_source": "Resolución 123-2024"
  }'
```

### Renombrar Unidad (Versionamiento)

```bash
curl -X PUT http://localhost:3001/api/v1/units/{id}/rename \
  -H "Content-Type: application/json" \
  -d '{
    "new_name": "Dirección Ejecutiva",
    "act_admin_source": "Resolución 456-2024"
  }'
```

**¿Qué pasa internamente?**
1. Se busca la validez actual (end_date IS NULL)
2. Se cierra esa validez (UPDATE end_date = NOW)
3. Se crea nueva validez con el nuevo nombre
4. Se actualiza el puntero `current_name` en la tabla maestra

### Trasladar Funcionario

```bash
curl -X POST http://localhost:3001/api/v1/assignments/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "unit_id": "223e4567-e89b-12d3-a456-426614174001",
    "position_id": "323e4567-e89b-12d3-a456-426614174002",
    "is_unit_head": false
  }'
```

**¿Qué pasa internamente?**
1. Se busca asignación activa actual (end_date IS NULL)
2. Se cierra esa asignación (UPDATE end_date = NOW)
3. Se crea nueva asignación en la nueva unidad
4. Constraint de BD previene asignaciones concurrentes

### Consultar Contexto Actual (HOT PATH)

```bash
curl http://localhost:3001/api/v1/assignments/users/{user_id}/current-context
```

**Respuesta:**
```json
{
  "unit_id": "223e4567-e89b-12d3-a456-426614174001",
  "unit_name": "Dirección General",
  "position_name": "Coordinador",
  "is_unit_head": false
}
```

**Optimizaciones:**
- Query con JOINs selectivos (solo campos necesarios)
- Índice parcial en `(user_id) WHERE end_date IS NULL`
- Objetivo: **<50ms** de respuesta

### Consultar Historial

```bash
# Historial completo
curl http://localhost:3001/api/v1/assignments/users/{user_id}/history

# En fecha específica
curl "http://localhost:3001/api/v1/assignments/users/{user_id}/history?date=2024-03-15"
```

### Tipos de Dependencia

```http
GET /api/v1/dependency-types
```

### Roles Funcionales

```http
GET /api/v1/functional-roles
GET /api/v1/functional-roles/{roleId}/users
POST /api/v1/functional-roles/{roleId}/users/{userId}
DELETE /api/v1/functional-roles/{roleId}/users/{userId}
```

## 🧪 Testing

### Ejecutar Tests

```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Tests en modo watch
npm run test:watch
```

### Cobertura de Tests

El proyecto está configurado con Jest para generar reportes compatibles con SonarQube:

```json
{
  "coverageThresholds": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

Archivos excluidos de coverage:
- `*.module.ts`
- `*.dto.ts`
- `main.ts`
- `*.config.ts`

### Tests Implementados

#### UnitsService
-  Crear unidad con validez inicial
-  Renombrar unidad (versionamiento)
- ❌ Error cuando código duplicado
- ❌ Error cuando unidad padre no existe
- ❌ Error cuando no hay validez activa
-  Obtener historial de unidad

#### AssignmentsService
-  Trasladar usuario cerrando asignación anterior
-  Crear primera asignación cuando no existe
- ❌ Error cuando unidad no existe
- ❌ Error cuando cargo no existe
- ⚡ Consultar contexto actual (performance)
-  Consultar historial por fecha

## 🔍 Queries Críticas

### Nombre Actual de Unidad

```sql
-- Denormalizado (rápido)
SELECT current_name FROM administrative_units WHERE id = :id;

-- Con validez (histórico)
SELECT valid_name FROM unit_validity 
WHERE unit_id = :id AND end_date IS NULL;
```

### Asignación Actual de Usuario

```sql
SELECT a.*, u.current_name, p.name
FROM user_position_assignments a
JOIN administrative_units u ON a.unit_id = u.id
JOIN functional_positions p ON a.position_id = p.id
WHERE a.user_id = :user_id 
  AND a.end_date IS NULL;
```

**Índice crítico:**
```sql
CREATE UNIQUE INDEX idx_user_single_active_assignment 
ON user_position_assignments(user_id) 
WHERE end_date IS NULL;
```

### Asignación en Fecha Histórica

```sql
SELECT * FROM user_position_assignments
WHERE user_id = :user_id
  AND start_date <= :date
  AND (end_date IS NULL OR end_date >= :date);
```

## 🗄️ Migraciones

### Generar Migración

```bash
npm run migration:generate -- -n NombreMigracion
```

### Ejecutar Migraciones

```bash
npm run migration:run
```

### Revertir Última Migración

```bash
npm run migration:revert
```

##  Índices Importantes

```sql
-- Unidades
CREATE INDEX idx_units_parent ON administrative_units(parent_unit_id);
CREATE UNIQUE INDEX idx_units_code ON administrative_units(code);

-- Validez de Unidades
CREATE INDEX idx_unit_validity_temporal ON unit_validity(unit_id, start_date, end_date);
CREATE INDEX idx_unit_validity_current ON unit_validity(unit_id) WHERE end_date IS NULL;

-- Asignaciones
CREATE INDEX idx_assignments_temporal ON user_position_assignments(user_id, start_date, end_date);
CREATE INDEX idx_assignments_unit ON user_position_assignments(unit_id, end_date);
CREATE UNIQUE INDEX idx_user_single_active ON user_position_assignments(user_id) WHERE end_date IS NULL;
```

## 🛡️ Reglas de Negocio

### Invariantes del Sistema

1. **Unicidad de Asignación Activa**
   - Un usuario NO puede estar en dos unidades al mismo tiempo
   - Garantizado por: `UNIQUE INDEX ... WHERE end_date IS NULL`

2. **Unicidad de Validez Activa**
   - Una unidad NO puede tener dos nombres vigentes simultáneamente
   - Garantizado por lógica de aplicación (transacciones)

3. **Inmutabilidad Histórica**
   - NUNCA se hace UPDATE a campos históricos
   - Solo INSERT de nuevos registros con temporal boundaries

4. **Integridad Referencial**
   - Eliminación de unidad: CASCADE a valideces y asignaciones
   - Eliminación de usuario: CASCADE a asignaciones

## 🔐 Seguridad

- Validación de entrada con `class-validator`
- Global ValidationPipe con `whitelist` y `forbidNonWhitelisted`
- CORS configurado por ambiente
- Logging estructurado con NestJS Logger
- TypeORM para prevenir SQL injection

## 📈 Performance

### Objetivos

- **Contexto Actual**: <50ms
- **Historial**: <200ms
- **Árbol Organizacional**: <500ms

### Estrategias

1. **Índices Parciales**: WHERE end_date IS NULL
2. **Denormalización**: current_name en tabla maestra
3. **JOINs Selectivos**: Solo campos necesarios
4. **Fastify**: Servidor de alto rendimiento

## 📝 Convenciones de Código

Siguiendo [CODING_STANDARDS.md](./CODING_STANDARDS.md):

- Archivos: `kebab-case.tipo.ts`
- Clases: `PascalCase`
- Variables: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`
- Tablas DB: `snake_case`
- Commits: Conventional Commits

## 🤝 Contribución

Ver [CODING_STANDARDS.md](./CODING_STANDARDS.md) para guías detalladas de:
- Arquitectura y patrones
- Estándares de código NestJS
- Testing
- Documentación API
- Conventional Commits

## 📄 Licencia

UNLICENSED - Uso exclusivo Alcaldía de Medellín

---

**Versión**: 1.0  
**Fecha**: Noviembre 2025  
**Proyecto**: SGDEA Visor360  
**Framework**: NestJS 11.x  
**Autor**: Equipo de Desarrollo Visor360
