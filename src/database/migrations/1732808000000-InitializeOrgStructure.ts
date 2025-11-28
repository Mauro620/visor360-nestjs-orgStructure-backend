import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class InitializeOrgStructure1732808000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Crear esquema si no existe
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS orgstructure`);

        // Tabla: functional_positions
        await queryRunner.createTable(
            new Table({
                name: 'functional_positions',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        length: '150',
                    },
                    {
                        name: 'level',
                        type: 'int',
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Tabla: functional_roles
        await queryRunner.createTable(
            new Table({
                name: 'functional_roles',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        length: '150',
                    },
                    {
                        name: 'description',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Tabla: user_references
        await queryRunner.createTable(
            new Table({
                name: 'user_references',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'user_id',
                        type: 'uuid',
                        isPrimary: true,
                    },
                    {
                        name: 'admin_status',
                        type: 'enum',
                        enum: ['ACTIVE', 'ON_LEAVE', 'TERMINATED'],
                        default: "'ACTIVE'",
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Tabla: administrative_units
        await queryRunner.createTable(
            new Table({
                name: 'administrative_units',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'code',
                        type: 'varchar',
                        length: '50',
                        isUnique: true,
                    },
                    {
                        name: 'current_name',
                        type: 'varchar',
                        length: '200',
                    },
                    {
                        name: 'parent_unit_id',
                        type: 'uuid',
                        isNullable: true,
                    },
                    {
                        name: 'status',
                        type: 'enum',
                        enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'],
                        default: "'ACTIVE'",
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Foreign key: parent_unit_id -> administrative_units.id
        await queryRunner.createForeignKey(
            'orgstructure.administrative_units',
            new TableForeignKey({
                columnNames: ['parent_unit_id'],
                referencedTableName: 'administrative_units',
                referencedSchema: 'orgstructure',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // Índice en parent_unit_id
        await queryRunner.createIndex(
            'orgstructure.administrative_units',
            new TableIndex({
                name: 'idx_units_parent',
                columnNames: ['parent_unit_id'],
            }),
        );

        // Tabla: unit_validity (HISTÓRICA)
        await queryRunner.createTable(
            new Table({
                name: 'unit_validity',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'unit_id',
                        type: 'uuid',
                    },
                    {
                        name: 'valid_name',
                        type: 'varchar',
                        length: '200',
                    },
                    {
                        name: 'start_date',
                        type: 'timestamp',
                    },
                    {
                        name: 'end_date',
                        type: 'timestamp',
                        isNullable: true,
                    },
                    {
                        name: 'act_admin_source',
                        type: 'varchar',
                        length: '255',
                        isNullable: true,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Foreign key: unit_id -> administrative_units.id
        await queryRunner.createForeignKey(
            'orgstructure.unit_validity',
            new TableForeignKey({
                columnNames: ['unit_id'],
                referencedTableName: 'administrative_units',
                referencedSchema: 'orgstructure',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        // Índices para consultas temporales
        await queryRunner.createIndex(
            'orgstructure.unit_validity',
            new TableIndex({
                name: 'idx_unit_validity_temporal',
                columnNames: ['unit_id', 'start_date', 'end_date'],
            }),
        );

        // Índice parcial para validez actual (WHERE end_date IS NULL)
        await queryRunner.query(`
      CREATE INDEX idx_unit_validity_current 
      ON orgstructure.unit_validity(unit_id) 
      WHERE end_date IS NULL
    `);

        // Tabla: user_position_assignments (HISTÓRICA)
        await queryRunner.createTable(
            new Table({
                name: 'user_position_assignments',
                schema: 'orgstructure',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'user_id',
                        type: 'uuid',
                    },
                    {
                        name: 'unit_id',
                        type: 'uuid',
                    },
                    {
                        name: 'position_id',
                        type: 'uuid',
                    },
                    {
                        name: 'start_date',
                        type: 'timestamp',
                    },
                    {
                        name: 'end_date',
                        type: 'timestamp',
                        isNullable: true,
                    },
                    {
                        name: 'is_unit_head',
                        type: 'boolean',
                        default: false,
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
            }),
            true,
        );

        // Foreign keys
        await queryRunner.createForeignKey(
            'orgstructure.user_position_assignments',
            new TableForeignKey({
                columnNames: ['user_id'],
                referencedTableName: 'user_references',
                referencedSchema: 'orgstructure',
                referencedColumnNames: ['user_id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createForeignKey(
            'orgstructure.user_position_assignments',
            new TableForeignKey({
                columnNames: ['unit_id'],
                referencedTableName: 'administrative_units',
                referencedSchema: 'orgstructure',
                referencedColumnNames: ['id'],
                onDelete: 'CASCADE',
            }),
        );

        await queryRunner.createForeignKey(
            'orgstructure.user_position_assignments',
            new TableForeignKey({
                columnNames: ['position_id'],
                referencedTableName: 'functional_positions',
                referencedSchema: 'orgstructure',
                referencedColumnNames: ['id'],
                onDelete: 'RESTRICT',
            }),
        );

        // Índices para consultas temporales
        await queryRunner.createIndex(
            'orgstructure.user_position_assignments',
            new TableIndex({
                name: 'idx_assignments_temporal',
                columnNames: ['user_id', 'start_date', 'end_date'],
            }),
        );

        await queryRunner.createIndex(
            'orgstructure.user_position_assignments',
            new TableIndex({
                name: 'idx_assignments_unit',
                columnNames: ['unit_id', 'end_date'],
            }),
        );

        //  ÍNDICE ÚNICO PARCIAL: Previene asignaciones concurrentes
        await queryRunner.query(`
      CREATE UNIQUE INDEX idx_user_single_active_assignment 
      ON orgstructure.user_position_assignments(user_id) 
      WHERE end_date IS NULL
    `);

        // Habilitar extensión uuid-ossp si no existe
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar índices únicos parciales
        await queryRunner.query(
            `DROP INDEX IF EXISTS orgstructure.idx_user_single_active_assignment`,
        );
        await queryRunner.query(`DROP INDEX IF EXISTS orgstructure.idx_unit_validity_current`);

        // Eliminar tablas en orden inverso (por dependencias)
        await queryRunner.dropTable('orgstructure.user_position_assignments', true);
        await queryRunner.dropTable('orgstructure.unit_validity', true);
        await queryRunner.dropTable('orgstructure.administrative_units', true);
        await queryRunner.dropTable('orgstructure.user_references', true);
        await queryRunner.dropTable('orgstructure.functional_roles', true);
        await queryRunner.dropTable('orgstructure.functional_positions', true);

        // Eliminar esquema
        await queryRunner.query(`DROP SCHEMA IF EXISTS orgstructure CASCADE`);
    }
}
