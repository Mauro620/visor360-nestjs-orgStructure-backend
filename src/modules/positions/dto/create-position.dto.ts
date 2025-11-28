import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, IsInt, Min } from 'class-validator';

export class CreatePositionDto {
    @ApiProperty({
        description: 'Nombre del cargo funcional',
        example: 'Coordinador',
        maxLength: 150,
    })
    @IsString({ message: 'El nombre debe ser una cadena de texto.' })
    @IsNotEmpty({ message: 'El nombre es obligatorio.' })
    @MaxLength(150, { message: 'El nombre no puede tener más de 150 caracteres.' })
    name: string;

    @ApiProperty({
        description: 'Nivel jerárquico del cargo',
        example: 3,
        minimum: 1,
    })
    @IsInt({ message: 'El nivel debe ser un número entero.' })
    @Min(1, { message: 'El nivel debe ser al menos 1.' })
    level: number;
}
