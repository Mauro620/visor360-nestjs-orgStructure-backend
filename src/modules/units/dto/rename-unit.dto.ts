import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class RenameUnitDto {
    @ApiProperty({
        description: 'Nuevo nombre de la unidad administrativa',
        example: 'Dirección Ejecutiva',
        maxLength: 200,
    })
    @IsString({ message: 'El nombre debe ser una cadena de texto.' })
    @IsNotEmpty({ message: 'El nombre es obligatorio.' })
    @MaxLength(200, { message: 'El nombre no puede tener más de 200 caracteres.' })
    new_name: string;

    @ApiProperty({
        description: 'Fuente del acto administrativo que autoriza el cambio',
        example: 'Resolución 456-2024',
        maxLength: 255,
    })
    @IsString()
    @IsNotEmpty({ message: 'El acto administrativo es obligatorio.' })
    @MaxLength(255)
    act_admin_source: string;
}
