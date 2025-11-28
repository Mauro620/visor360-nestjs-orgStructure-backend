import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsOptional, IsUUID } from 'class-validator';

export class CreateUnitDto {
    @ApiProperty({
        description: 'Código único de la unidad administrativa',
        example: 'AGN-001',
        maxLength: 50,
    })
    @IsString({ message: 'El código debe ser una cadena de texto.' })
    @IsNotEmpty({ message: 'El código es obligatorio.' })
    @MaxLength(50, { message: 'El código no puede tener más de 50 caracteres.' })
    code: string;

    @ApiProperty({
        description: 'Nombre de la unidad administrativa',
        example: 'Dirección General',
        maxLength: 200,
    })
    @IsString({ message: 'El nombre debe ser una cadena de texto.' })
    @IsNotEmpty({ message: 'El nombre es obligatorio.' })
    @MaxLength(200, { message: 'El nombre no puede tener más de 200 caracteres.' })
    name: string;

    @ApiProperty({
        description: 'ID de la unidad padre (opcional para unidades raíz)',
        example: '123e4567-e89b-12d3-a456-426614174000',
        required: false,
    })
    @IsOptional()
    @IsUUID('4', { message: 'El ID de la unidad padre debe ser un UUID válido.' })
    parent_unit_id?: string;

    @ApiProperty({
        description: 'Fuente del acto administrativo',
        example: 'Resolución 123-2024',
        maxLength: 255,
    })
    @IsString()
    @IsNotEmpty({ message: 'El acto administrativo es obligatorio.' })
    @MaxLength(255)
    act_admin_source: string;
}
