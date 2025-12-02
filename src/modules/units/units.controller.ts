import { Controller, Get, Post, Put, Body, Param, HttpCode, HttpStatus, Patch, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { RenameUnitDto } from './dto/rename-unit.dto';
import { ChangeUnitStatusDto } from './dto/change-unit-status.dto';
import { GetHeadsHistoryQueryDto } from './dto/get-heads-history-query.dto';

@Controller('units')
@ApiTags('Unidades Administrativas')
export class UnitsController {
    constructor(private readonly unitsService: UnitsService) { }

    @Post()
    @ApiOperation({
        summary: 'Crear nueva unidad administrativa',
        description:
            'Crea una unidad administrativa y su primer registro de validez con fecha de inicio actual.',
    })
    @ApiResponse({ status: 201, description: 'Unidad creada exitosamente' })
    @ApiResponse({ status: 409, description: 'Ya existe una unidad con ese código' })
    @ApiResponse({ status: 404, description: 'Unidad padre no encontrada' })
    async createUnit(@Body() dto: CreateUnitDto) {
        return await this.unitsService.createUnit(dto);
    }

    @Put(':id/rename')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Renombrar unidad administrativa',
        description:
            ' Implementa versionamiento histórico: cierra la validez actual y crea una nueva versión sin sobrescribir datos.',
    })
    @ApiParam({ name: 'id', description: 'ID de la unidad administrativa' })
    @ApiResponse({ status: 200, description: 'Unidad renombrada exitosamente' })
    @ApiResponse({ status: 404, description: 'Unidad no encontrada' })
    @ApiResponse({ status: 409, description: 'Estado inconsistente de validez' })
    async renameUnit(@Param('id') id: string, @Body() dto: RenameUnitDto) {
        await this.unitsService.renameUnit(id, dto);
        return { message: 'Unidad renombrada exitosamente' };
    }

    @Patch(':id/status')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Cambiar estado de unidad administrativa' })
    @ApiParam({ name: 'id', description: 'ID de la unidad administrativa' })
    @ApiResponse({ status: 200, description: 'Estado actualizado exitosamente' })
    @ApiResponse({ status: 404, description: 'Unidad no encontrada' })
    async changeUnitStatus(@Param('id') id: string, @Body() dto: ChangeUnitStatusDto) {
        await this.unitsService.changeUnitStatus(id, dto);
        return { message: 'Estado de la unidad actualizado' };
    }

    @Get(':id/history')
    @ApiOperation({
        summary: 'Obtener historial de nombres de unidad',
        description: 'Retorna todos los registros de validez ordenados por fecha de inicio.',
    })
    @ApiParam({ name: 'id', description: 'ID de la unidad administrativa' })
    @ApiResponse({ status: 200, description: 'Historial obtenido exitosamente' })
    @ApiResponse({ status: 404, description: 'Unidad no encontrada' })
    async getUnitHistory(@Param('id') id: string) {
        return await this.unitsService.getUnitHistory(id);
    }

    @Get(':id/heads-history')
    @ApiOperation({ summary: 'Obtener historial de jefes de una unidad' })
    @ApiParam({ name: 'id', description: 'ID de la unidad administrativa' })
    @ApiResponse({ status: 200, description: 'Historial de jefes obtenido' })
    async getHeadsHistory(@Param('id') id: string, @Query() query: GetHeadsHistoryQueryDto) {
        return await this.unitsService.getHeadsHistory(id, query);
    }

    @Get('tree')
    @ApiOperation({
        summary: 'Obtener árbol jerárquico de unidades',
        description: 'Retorna todas las unidades activas con sus relaciones padre-hijo.',
    })
    @ApiResponse({ status: 200, description: 'Árbol obtenido exitosamente' })
    async getUnitTree() {
        return await this.unitsService.getUnitTree();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Obtener unidad por ID',
        description: 'Retorna una unidad específica con sus relaciones.',
    })
    @ApiParam({ name: 'id', description: 'ID de la unidad administrativa' })
    @ApiResponse({ status: 200, description: 'Unidad encontrada' })
    @ApiResponse({ status: 404, description: 'Unidad no encontrada' })
    async getUnitById(@Param('id') id: string) {
        return await this.unitsService.getUnitById(id);
    }

    @Get()
    @ApiOperation({
        summary: 'Listar todas las unidades',
        description: 'Retorna todas las unidades activas ordenadas por código.',
    })
    @ApiResponse({ status: 200, description: 'Lista obtenida exitosamente' })
    async getAllUnits() {
        return await this.unitsService.getAllUnits();
    }
}
