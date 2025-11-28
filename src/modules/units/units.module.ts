import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitsController } from './units.controller';
import { UnitsService } from './units.service';
import { AdministrativeUnit } from '../../entities/administrative-unit.entity';
import { UnitValidity } from '../../entities/unit-validity.entity';

@Module({
    imports: [TypeOrmModule.forFeature([AdministrativeUnit, UnitValidity])],
    controllers: [UnitsController],
    providers: [UnitsService],
    exports: [UnitsService],
})
export class UnitsModule { }
