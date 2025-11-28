import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DependencyTypesService } from './dependency-types.service';
import { DependencyType } from '../../entities/dependency-type.entity';

@ApiTags('Tipos de Dependencia')
@Controller('dependency-types')
export class DependencyTypesController {
    constructor(private readonly dependencyTypesService: DependencyTypesService) { }

    @Get()
    @ApiOperation({ summary: 'Listar todos los tipos de dependencia' })
    @ApiResponse({ status: 200, description: 'Lista de tipos de dependencia', type: [DependencyType] })
    findAll() {
        return this.dependencyTypesService.findAll();
    }
}
