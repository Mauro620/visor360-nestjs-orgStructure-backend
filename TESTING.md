#  Guía Rápida de Pruebas

##  Estado Actual

Los contenedores están corriendo correctamente:
-  PostgreSQL: `orgstructure-postgres-dev`
-  Aplicación NestJS: `orgstructure-app-dev`
-  Migraciones ejecutadas exitosamente

##  Comandos Útiles

### Ver Logs en Tiempo Real

```bash
# Ver logs de la aplicación
docker compose logs -f app-dev

# Ver logs de PostgreSQL
docker compose logs -f postgres  

# Ver logs de todos los servicios
docker compose logs -f
```

### Verificar Estado de Servicios

```bash
# Estado de contenedores
docker compose ps

# Verificar salud de la app
curl http://localhost:3001/api/v1/units
```

### Acceder a la Base de Datos

```bash
# Conectar a PostgreSQL
docker compose exec postgres psql -U postgres -d visor360_orgstructure

# Ver tablas
\dt orgstructure.*

# Ver datos
SELECT * FROM orgstructure.administrative_units;
SELECT * FROM orgstructure.migrations;
\q
```

##  Probar la API

### 1. Abrir Swagger

Navega a: http://localhost:3001/api

### 2. Crear una Unidad Administrativa

```bash
curl -X POST http://localhost:3001/api/v1/units \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AGN-001",
    "name": "Dirección General",
    "act_admin_source": "Resolución 123-2024"
  }'
```

### 3. Listar Unidades

```bash
curl http://localhost:3001/api/v1/units
```

### 4. Crear un Cargo Funcional

```bash
curl -X POST http://localhost:3001/api/v1/positions \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Coordinador",
    "level": 3
  }'
```

### 5. Renombrar Unidad (Historicidad)

```bash
# Primero obtener el ID de la unidad creada
UNIT_ID="<copiar-id-de-response-anterior>"

# Renombrar (esto crea una nueva validez, sin sobrescribir)
curl -X PUT http://localhost:3001/api/v1/units/$UNIT_ID/rename \
  -H "Content-Type: application/json" \
  -d '{
    "new_name": "Dirección Ejecutiva",
    "act_admin_source": "Resolución 456-2024"
  }'
```

### 6. Verificar Historial de Nombres

```bash
curl http://localhost:3001/api/v1/units/$UNIT_ID/history
```

**Deberías ver 2 registros:**
- Uno con `end_date: null` (nombre actual)
- Otro con `end_date: <fecha>` (nombre anterior)

### 7. Crear Asignación de Usuario

```bash
# Crear posición primero
POSITION_ID="<id-de-position>"
UNIT_ID="<id-de-unit>"

# Asignar usuario
curl -X POST http://localhost:3001/api/v1/assignments/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "unit_id": "'$UNIT_ID'",
    "position_id": "'$POSITION_ID'",
    "is_unit_head": false
  }'
```

### 8. Verificar Contexto Actual del Usuario

```bash
curl http://localhost:3001/api/v1/assignments/users/550e8400-e29b-41d4-a716-446655440000/current-context
```

### 9. Listar Tipos de Dependencia

```bash
curl http://localhost:3001/api/v1/dependency-types
```

### 10. Gestión de Roles Funcionales

```bash
# Listar roles (catálogo)
curl http://localhost:3001/api/v1/functional-roles

# Asignar rol a usuario
# Reemplazar ROLE_ID y USER_ID con valores reales
curl -X POST http://localhost:3001/api/v1/functional-roles/$ROLE_ID/users/$USER_ID

# Listar usuarios por rol
curl http://localhost:3001/api/v1/functional-roles/$ROLE_ID/users
```

## 🧪 Ejecutar Tests

### Tests Unitarios

```bash
# Ejecutar todos los tests
docker compose exec app-dev npm run test

# Tests con coverage
docker compose exec app-dev npm run test:cov

# Ver el reporte de coverage
# Los resultados estarán en coverage/lcov-report/index.html
```

### Verificar Cobertura

```bash
docker compose exec app-dev npm run test:cov
```

Deberías ver:
- Test Suites: 2 passed
- Tests: ~18 passed
- Coverage: >80%

##  Análisis con SonarQube (Opcional)

### 1. Levantar SonarQube

```bash
docker compose --profile testing up -d sonarqube

# Esperar 1-2 minutos a que inicie
docker compose logs -f sonarqube
```

### 2. Acceder a SonarQube

- URL: http://localhost:9000
- Usuario: `admin`
- Password: `admin` (cambiar en primer login)

### 3. Configurar Proyecto

1. Login en SonarQube
2. Create Project > Manually
3. Project key: `orgstructure-service`
4. Display name: `OrgStructure Service`
5. Setup > Locally
6. Generate token
7. Choose build tool > Other

### 4. Ejecutar Análisis

```bash
# Generar coverage
docker compose exec app-dev npm run test:cov

# Instalar sonar-scanner (si no lo tienes)
npm install -g sonarqube-scanner

# Ejecutar análisis
sonar-scanner \
  -Dsonar.projectKey=orgstructure-service \
  -Dsonar.sources=src \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=<tu-token> \
  -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info
```

## 🗄️ Gestión de Base de Datos con pgAdmin (Opcional)

### 1. Levantar pgAdmin

```bash
docker compose --profile tools up -d pgadmin
```

### 2. Acceder

- URL: http://localhost:5050
- Email: `admin@visor360.local`
- Password: `admin`

### 3. Conectar a PostgreSQL

1. Add New Server
2. General > Name: `OrgStructure Local`
3. Connection:
   - Host: `postgres`
   - Port: `5432`
   - Database: `visor360_orgstructure`
   - Username: `postgres`
   - Password: `postgres_dev_password`
4. Save

##  Verificar Estructura de Datos

### Verificar Tablas Creadas

```sql
-- Conectar a la BD
docker compose exec postgres psql -U postgres -d visor360_orgstructure

-- Ver todas las tablas
\dt orgstructure.*

-- Deberías ver:
-- administrative_units
-- functional_positions
-- functional_roles
-- migrations
-- unit_validity
-- user_position_assignments
-- user_references
```

### Verificar Índices

```sql
SELECT 
  schemaname, 
  tablename, 
  indexname 
FROM pg_indexes 
WHERE schemaname = 'orgstructure' 
ORDER BY tablename, indexname;
```

Deberías ver los índices parciales:
- `idx_user_single_active_assignment`
- `idx_unit_validity_current`

##  Troubleshooting

### La aplicación no responde

```bash
# Ver logs
docker compose logs -f app-dev

# Reiniciar contenedor
docker compose restart app-dev
```

### Error de conexión a PostgreSQL

```bash
# Verificar que PostgreSQL está corriendo
docker compose ps postgres

# Verificar salud
docker compose exec postgres pg_isready -U postgres

# Reiniciar todo
docker compose down && docker compose up -d
```

### Puerto 5432 ocupado

Si tienes PostgreSQL instalado localmente:

1. Detener PostgreSQL local: `sudo systemctl stop postgresql`
2. O cambiar puerto en `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"  # Mapear a puerto diferente
   ```

### Error de conexión (Connection reset by peer)

Si obtienes errores de conexión con `curl` o herramientas locales, intenta forzar IPv4:

```bash
curl -4 http://localhost:3001/api/v1/units
```

Esto sucede si tu sistema intenta usar IPv6 (`::1`) y Docker solo está escuchando en IPv4.

### Limpiar y empezar de nuevo

```bash
# Detener y eliminar volúmenes (borra datos de BD)
docker compose down -v

# Levantar de nuevo
docker compose up -d
```

## 📝 Checklist de Verificación

- [ ] Contenedores corriendo (`docker compose ps`)
- [ ] Swagger accesible (http://localhost:3001/api)
- [ ] Crear unidad exitoso (POST /units)
- [ ] Listar unidades funciona (GET /units)
- [ ] Renombrar unidad funciona (PUT /units/:id/rename)
- [ ] Ver historial funciona (GET /units/:id/history)
- [ ] Tests pasan (`docker compose exec app-dev npm run test`)
- [ ] Coverage >80% (`docker compose exec app-dev npm run test:cov`)
- [ ] Conexión a BD funciona (psql)

## 🎯 Siguiente Paso

Una vez verificado todo localmente, estás listo para:

1. **Deployment en Azure**: Ver [DEPLOYMENT.md](./DEPLOYMENT.md) sección "Producción en Azure"
2. **CI/CD**: Configurar GitHub Actions para deployment automático
3. **Monitoring**: Configurar logs y métricas en Azure

---

**Nota**: Usa `docker compose` (sin guion) en lugar de `docker-compose` para evitar errores de compatibilidad con Python 3.12.
