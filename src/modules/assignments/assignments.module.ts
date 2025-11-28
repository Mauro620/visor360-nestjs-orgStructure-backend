import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';
import { UserPositionAssignment } from '../../entities/user-position-assignment.entity';
import { UserReference } from '../../entities/user-reference.entity';
import { AdministrativeUnit } from '../../entities/administrative-unit.entity';
import { FunctionalPosition } from '../../entities/functional-position.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserPositionAssignment,
            UserReference,
            AdministrativeUnit,
            FunctionalPosition,
        ]),
    ],
    controllers: [AssignmentsController],
    providers: [AssignmentsService],
    exports: [AssignmentsService],
})
export class AssignmentsModule { }
