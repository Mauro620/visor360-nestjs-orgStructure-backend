import { Controller, Get, Post, Delete, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { FunctionalRolesService } from './functional-roles.service';
import { FunctionalRole } from '../../entities/functional-role.entity';
import { CreateFunctionalRoleDto } from './dto/create-functional-role.dto';

@ApiTags('Roles Funcionales')
@Controller('functional-roles')
export class FunctionalRolesController {
    constructor(private readonly functionalRolesService: FunctionalRolesService) { }

    @Get()
    @ApiOperation({ summary: 'Listar catálogo de roles funcionales' })
    @ApiResponse({ status: 200, type: [FunctionalRole] })
    findAll() {
        return this.functionalRolesService.findAll();
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Crear rol funcional' })
    @ApiResponse({ status: 201, description: 'Rol creado exitosamente', type: FunctionalRole })
    createRole(@Body() dto: CreateFunctionalRoleDto) {
        return this.functionalRolesService.createRole(dto);
    }

    @Post(':roleId/users/:userId')
    @ApiOperation({ summary: 'Asignar rol funcional a un usuario' })
    @ApiParam({ name: 'roleId', description: 'ID del rol funcional' })
    @ApiParam({ name: 'userId', description: 'ID del usuario' })
    @ApiResponse({ status: 201, description: 'Rol asignado exitosamente' })
    @ApiResponse({ status: 404, description: 'Rol o usuario no encontrado' })
    @ApiResponse({ status: 409, description: 'El usuario ya tiene este rol' })
    assignRole(
        @Param('roleId') roleId: string,
        @Param('userId') userId: string,
    ) {
        return this.functionalRolesService.assignRoleToUser(roleId, userId);
    }

    @Delete(':roleId/users/:userId')
    @ApiOperation({ summary: 'Revocar rol funcional a un usuario' })
    @ApiResponse({ status: 200, description: 'Rol revocado exitosamente' })
    revokeRole(
        @Param('roleId') roleId: string,
        @Param('userId') userId: string,
    ) {
        return this.functionalRolesService.revokeRoleFromUser(roleId, userId);
    }

    @Get(':roleId/users')
    @ApiOperation({ summary: 'Listar usuarios con un rol específico' })
    @ApiResponse({ status: 200, description: 'Lista de usuarios con el rol' })
    getUsersByRole(@Param('roleId') roleId: string) {
        return this.functionalRolesService.findUsersByRole(roleId);
    }
}
