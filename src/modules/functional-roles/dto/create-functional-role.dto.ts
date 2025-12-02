import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateFunctionalRoleDto {
    @ApiProperty({ description: 'Nombre del rol funcional', example: 'Gestor de Digitalización', maxLength: 200 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    name: string;

    @ApiProperty({ description: 'Descripción del rol', required: false, maxLength: 500 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    description: string;
}
