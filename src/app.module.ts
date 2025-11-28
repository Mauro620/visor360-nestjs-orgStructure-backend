import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitsModule } from './modules/units/units.module';
import { AssignmentsModule } from './modules/assignments/assignments.module';
import { PositionsModule } from './modules/positions/positions.module';
import { AdministrativeUnit } from './entities/administrative-unit.entity';
import { UnitValidity } from './entities/unit-validity.entity';
import { FunctionalPosition } from './entities/functional-position.entity';
import { FunctionalRole } from './entities/functional-role.entity';
import { UserReference } from './entities/user-reference.entity';
import { UserPositionAssignment } from './entities/user-position-assignment.entity';
import { DependencyType } from './entities/dependency-type.entity';
import { UserFunctionalRole } from './entities/user-functional-role.entity';
import { DependencyTypesModule } from './modules/dependency-types/dependency-types.module';
import { FunctionalRolesModule } from './modules/functional-roles/functional-roles.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),
        TypeOrmModule.forRoot({
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,
            username: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASS || 'postgres',
            database: process.env.DB_NAME || 'visor360_orgstructure',
            schema: process.env.DB_SCHEMA || 'orgstructure',
            entities: [
                AdministrativeUnit,
                UnitValidity,
                FunctionalPosition,
                FunctionalRole,
                UserReference,
                UserPositionAssignment,
                DependencyType,
                UserFunctionalRole,
            ],
            synchronize: false,
            logging: process.env.NODE_ENV === 'development',
            retryAttempts: 5,
            retryDelay: 3000,
        }),
        UnitsModule,
        AssignmentsModule,
        PositionsModule,
        DependencyTypesModule,
        FunctionalRolesModule,
    ],
})
export class AppModule { }
