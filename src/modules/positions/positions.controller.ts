import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PositionsService } from './positions.service';
import { CreatePositionDto } from './dto/create-position.dto';

@Controller('positions')
@ApiTags('Cargos Funcionales')
export class PositionsController {
    constructor(private readonly positionsService: PositionsService) { }

    @Post()
    @ApiOperation({ summary: 'Crear nuevo cargo funcional' })
    @ApiResponse({ status: 201, description: 'Cargo creado exitosamente' })
    async create(@Body() dto: CreatePositionDto) {
        return await this.positionsService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todos los cargos funcionales' })
    @ApiResponse({ status: 200, description: 'Lista obtenida exitosamente' })
    async findAll() {
        return await this.positionsService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener cargo por ID' })
    @ApiParam({ name: 'id', description: 'ID del cargo' })
    @ApiResponse({ status: 200, description: 'Cargo encontrado' })
    @ApiResponse({ status: 404, description: 'Cargo no encontrado' })
    async findOne(@Param('id') id: string) {
        return await this.positionsService.findOne(id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Actualizar cargo' })
    @ApiParam({ name: 'id', description: 'ID del cargo' })
    @ApiResponse({ status: 200, description: 'Cargo actualizado exitosamente' })
    @ApiResponse({ status: 404, description: 'Cargo no encontrado' })
    async update(@Param('id') id: string, @Body() dto: Partial<CreatePositionDto>) {
        return await this.positionsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar cargo' })
    @ApiParam({ name: 'id', description: 'ID del cargo' })
    @ApiResponse({ status: 204, description: 'Cargo eliminado exitosamente' })
    @ApiResponse({ status: 404, description: 'Cargo no encontrado' })
    async remove(@Param('id') id: string) {
        await this.positionsService.remove(id);
    }
}
