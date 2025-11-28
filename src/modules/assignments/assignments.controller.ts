import { Controller, Get, Post, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AssignmentsService } from './assignments.service';
import { TransferUserDto } from './dto/transfer-user.dto';

@Controller('assignments')
@ApiTags('Asignaciones de Funcionarios')
export class AssignmentsController {
    constructor(private readonly assignmentsService: AssignmentsService) { }

    @Post('transfer')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Trasladar funcionario',
        description:
            ' Implementa versionamiento histórico: cierra la asignación actual y crea una nueva sin sobrescribir datos. Garantiza que un usuario solo tenga una asignación activa.',
    })
    @ApiResponse({ status: 200, description: 'Usuario trasladado exitosamente' })
    @ApiResponse({ status: 404, description: 'Unidad o cargo no encontrado' })
    async transferUser(@Body() dto: TransferUserDto) {
        await this.assignmentsService.transferUser(dto);
        return { message: 'Usuario trasladado exitosamente' };
    }

    @Get('users/:id/current-context')
    @ApiOperation({
        summary: 'Obtener contexto actual del usuario',
        description:
            '⚡ HOT PATH: Query optimizado para responder en <50ms. Retorna la asignación activa del usuario con información de unidad y cargo.',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiResponse({
        status: 200,
        description: 'Contexto obtenido exitosamente',
        schema: {
            example: {
                unit_id: '123e4567-e89b-12d3-a456-426614174000',
                unit_name: 'Dirección General',
                position_name: 'Coordinador',
                is_unit_head: false,
            },
        },
    })
    @ApiResponse({ status: 200, description: 'Usuario sin asignación activa', schema: { example: null } })
    async getCurrentContext(@Param('id') userId: string) {
        return await this.assignmentsService.getCurrentContext(userId);
    }

    @Get('users/:id/history')
    @ApiOperation({
        summary: 'Obtener historial de asignaciones del usuario',
        description:
            'Retorna todas las asignaciones del usuario. Opcionalmente filtra por una fecha específica.',
    })
    @ApiParam({ name: 'id', description: 'ID del usuario' })
    @ApiQuery({
        name: 'date',
        required: false,
        description: 'Fecha para consultar asignación histórica (formato YYYY-MM-DD)',
        example: '2024-01-15',
    })
    @ApiResponse({ status: 200, description: 'Historial obtenido exitosamente' })
    async getUserHistory(@Param('id') userId: string, @Query('date') date?: string) {
        return await this.assignmentsService.getUserHistory(userId, date);
    }

    @Get('units/:id/assignments')
    @ApiOperation({
        summary: 'Obtener funcionarios de una unidad',
        description: 'Retorna todos los funcionarios asignados a una unidad.',
    })
    @ApiParam({ name: 'id', description: 'ID de la unidad' })
    @ApiQuery({
        name: 'activeOnly',
        required: false,
        description: 'Filtrar solo asignaciones activas',
        example: true,
    })
    @ApiResponse({ status: 200, description: 'Asignaciones obtenidas exitosamente' })
    async getUnitAssignments(
        @Param('id') unitId: string,
        @Query('activeOnly') activeOnly?: string,
    ) {
        const active = activeOnly === 'true' || activeOnly === undefined;
        return await this.assignmentsService.getUnitAssignments(unitId, active);
    }
}
