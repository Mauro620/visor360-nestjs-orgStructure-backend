-- Inicialización de base de datos para Docker
-- Este script se ejecuta automáticamente al crear el contenedor de PostgreSQL

-- Crear esquema orgstructure
CREATE SCHEMA IF NOT EXISTS orgstructure;

-- Crear base de datos para SonarQube
CREATE DATABASE sonarqube;

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Mensaje de inicialización
DO $$
BEGIN
  RAISE NOTICE 'Database initialized successfully for OrgStructure Service';
  RAISE NOTICE 'Schema: orgstructure';
  RAISE NOTICE 'SonarQube database: sonarqube';
END $$;
