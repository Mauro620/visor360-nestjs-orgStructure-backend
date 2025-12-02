import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsISO8601 } from 'class-validator';

export class GetHeadsHistoryQueryDto {
    @ApiPropertyOptional({ description: 'Fecha inicio (ISO 8601). Filtra jefaturas activas a partir de esta fecha.' })
    @IsOptional()
    @IsISO8601()
    start_date?: string;

    @ApiPropertyOptional({ description: 'Fecha fin (ISO 8601). Filtra jefaturas hasta esta fecha.' })
    @IsOptional()
    @IsISO8601()
    end_date?: string;
}
