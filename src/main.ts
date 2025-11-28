import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
    const logger = new Logger('Bootstrap');

    // Usar Fastify para mejor rendimiento
    const app = await NestFactory.create<NestFastifyApplication>(
        AppModule,
        new FastifyAdapter({ logger: true }),
    );

    // Global prefix
    const apiPrefix = process.env.API_PREFIX || 'api/v1';
    app.setGlobalPrefix(apiPrefix);

    // Validation pipe global
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Remueve propiedades no definidas en DTO
            forbidNonWhitelisted: true, // Lanza error si hay propiedades extras
            transform: true, // Transforma payloads a tipos DTO
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // CORS configuration
    const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:4200';
    app.enableCors({
        origin: process.env.NODE_ENV === 'production' ? corsOrigin : true,
        credentials: true,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    });

    // Swagger/OpenAPI configuration
    const config = new DocumentBuilder()
        .setTitle('Service-OrgStructure API')
        .setDescription(
            'API de Estructura Organizacional con Historicidad Completa - SGDEA Visor360.\n\n' +
            ' **Características Clave**:\n' +
            '- Versionamiento temporal de unidades administrativas\n' +
            '- Trazabilidad completa de traslados de funcionarios\n' +
            '- Consultas históricas por fecha\n' +
            '- Sin sobrescritura de datos (solo versionamiento)',
        )
        .setVersion('1.0')
        .addTag('Unidades Administrativas', 'Gestión de estructura jerárquica con historicidad')
        .addTag('Asignaciones de Funcionarios', 'Traslados y consultas con versionamiento temporal')
        .addTag('Cargos Funcionales', 'Catálogo de posiciones organizacionales')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
        customSiteTitle: 'Service-OrgStructure API Docs',
        customCss: '.swagger-ui .topbar { display: none }',
    });

    const port = Number(process.env.PORT) || 3001;
    await app.listen(port, '0.0.0.0');

    logger.log(` Service-OrgStructure running on: http://localhost:${port}/${apiPrefix}`);
    logger.log(`📚 Swagger documentation available at: http://localhost:${port}/api`);
    logger.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
}

bootstrap();
