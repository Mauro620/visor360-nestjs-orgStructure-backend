import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDependencyTypesAndRoles1732810000000 implements MigrationInterface {
    name = 'AddDependencyTypesAndRoles1732810000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Crear tabla dependency_types
        await queryRunner.query(`
            CREATE TABLE "orgstructure"."dependency_types" (
                "id" SERIAL NOT NULL,
                "name" character varying(100) NOT NULL,
                "description" text,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_dependency_type_name" UNIQUE ("name"),
                CONSTRAINT "PK_dependency_types" PRIMARY KEY ("id")
            )
        `);

        // 2. Crear tabla user_functional_roles
        await queryRunner.query(`
            CREATE TABLE "orgstructure"."user_functional_roles" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "role_id" uuid NOT NULL,
                "assigned_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_user_functional_roles" PRIMARY KEY ("id")
            )
        `);

        // Índices y FKs para user_functional_roles
        await queryRunner.query(`
            CREATE UNIQUE INDEX "idx_user_role_unique" ON "orgstructure"."user_functional_roles" ("user_id", "role_id")
        `);

        await queryRunner.query(`
            ALTER TABLE "orgstructure"."user_functional_roles" 
            ADD CONSTRAINT "FK_user_functional_roles_user" 
            FOREIGN KEY ("user_id") REFERENCES "orgstructure"."user_references"("user_id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "orgstructure"."user_functional_roles" 
            ADD CONSTRAINT "FK_user_functional_roles_role" 
            FOREIGN KEY ("role_id") REFERENCES "orgstructure"."functional_roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);

        // 3. Modificar administrative_units
        await queryRunner.query(`
            ALTER TABLE "orgstructure"."administrative_units" 
            ADD "dependency_type_id" integer
        `);

        await queryRunner.query(`
            ALTER TABLE "orgstructure"."administrative_units" 
            ADD CONSTRAINT "FK_administrative_units_dependency_type" 
            FOREIGN KEY ("dependency_type_id") REFERENCES "orgstructure"."dependency_types"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);

        // 4. Seed Data: Tipos de Dependencia
        await queryRunner.query(`
            INSERT INTO "orgstructure"."dependency_types" ("name", "description") VALUES
            ('Despacho del Alcalde', 'Nivel máximo de la administración municipal'),
            ('Secretaría', 'Dependencia de nivel directivo encargada de un sector administrativo'),
            ('Departamento Administrativo', 'Organismo técnico encargado de dirigir y coordinar un servicio'),
            ('Gerencia', 'Unidad administrativa especial con autonomía administrativa'),
            ('Subsecretaría', 'Dependencia adscrita a una Secretaría'),
            ('Dirección Técnica', 'Unidad operativa encargada de ejecutar planes y programas'),
            ('Unidad', 'Grupo de trabajo con funciones específicas'),
            ('Equipo de Trabajo', 'Grupo funcional temporal o permanente')
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orgstructure"."administrative_units" DROP CONSTRAINT "FK_administrative_units_dependency_type"`);
        await queryRunner.query(`ALTER TABLE "orgstructure"."administrative_units" DROP COLUMN "dependency_type_id"`);
        await queryRunner.query(`ALTER TABLE "orgstructure"."user_functional_roles" DROP CONSTRAINT "FK_user_functional_roles_role"`);
        await queryRunner.query(`ALTER TABLE "orgstructure"."user_functional_roles" DROP CONSTRAINT "FK_user_functional_roles_user"`);
        await queryRunner.query(`DROP INDEX "orgstructure"."idx_user_role_unique"`);
        await queryRunner.query(`DROP TABLE "orgstructure"."user_functional_roles"`);
        await queryRunner.query(`DROP TABLE "orgstructure"."dependency_types"`);
    }
}
