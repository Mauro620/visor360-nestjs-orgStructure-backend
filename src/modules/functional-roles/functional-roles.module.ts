import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FunctionalRole } from '../../entities/functional-role.entity';
import { UserFunctionalRole } from '../../entities/user-functional-role.entity';
import { UserReference } from '../../entities/user-reference.entity';
import { FunctionalRolesController } from './functional-roles.controller';
import { FunctionalRolesService } from './functional-roles.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            FunctionalRole,
            UserFunctionalRole,
            UserReference
        ])
    ],
    controllers: [FunctionalRolesController],
    providers: [FunctionalRolesService],
    exports: [FunctionalRolesService],
})
export class FunctionalRolesModule { }
