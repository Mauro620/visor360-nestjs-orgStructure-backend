import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class TransferUserDto {
    @ApiProperty({
        description: 'ID del usuario a trasladar',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID('4', { message: 'El ID del usuario debe ser un UUID válido.' })
    @IsNotEmpty({ message: 'El ID del usuario es obligatorio.' })
    user_id: string;

    @ApiProperty({
        description: 'ID de la unidad administrativa de destino',
        example: '223e4567-e89b-12d3-a456-426614174001',
    })
    @IsUUID('4', { message: 'El ID de la unidad debe ser un UUID válido.' })
    @IsNotEmpty({ message: 'El ID de la unidad es obligatorio.' })
    unit_id: string;

    @ApiProperty({
        description: 'ID del cargo funcional',
        example: '323e4567-e89b-12d3-a456-426614174002',
    })
    @IsUUID('4', { message: 'El ID del cargo debe ser un UUID válido.' })
    @IsNotEmpty({ message: 'El ID del cargo es obligatorio.' })
    position_id: string;

    @ApiProperty({
        description: '¿Es jefe de la unidad?',
        example: false,
        required: false,
    })
    @IsBoolean({ message: 'El campo is_unit_head debe ser booleano.' })
    @IsOptional()
    is_unit_head?: boolean;
}
