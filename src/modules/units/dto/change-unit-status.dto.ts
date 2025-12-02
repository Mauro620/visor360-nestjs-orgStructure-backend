import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UnitStatus } from '../../../entities/administrative-unit.entity';

export class ChangeUnitStatusDto {
    @ApiProperty({
        description: 'Nuevo estado de la unidad',
        enum: UnitStatus,
        example: UnitStatus.INACTIVE,
    })
    @IsEnum(UnitStatus, { message: 'Estado inválido' })
    status: UnitStatus;
}
