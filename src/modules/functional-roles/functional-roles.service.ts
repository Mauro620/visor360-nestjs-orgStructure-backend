import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FunctionalRole } from '../../entities/functional-role.entity';
import { UserFunctionalRole } from '../../entities/user-functional-role.entity';
import { UserReference } from '../../entities/user-reference.entity';
import { CreateFunctionalRoleDto } from './dto/create-functional-role.dto';

@Injectable()
export class FunctionalRolesService {
    constructor(
        @InjectRepository(FunctionalRole)
        private readonly rolesRepository: Repository<FunctionalRole>,
        @InjectRepository(UserFunctionalRole)
        private readonly userRolesRepository: Repository<UserFunctionalRole>,
        @InjectRepository(UserReference)
        private readonly userReferenceRepository: Repository<UserReference>,
    ) { }

    async findAll(): Promise<FunctionalRole[]> {
        return this.rolesRepository.find();
    }

    async createRole(dto: CreateFunctionalRoleDto): Promise<FunctionalRole> {
        // Check uniqueness by name
        const existing = await this.rolesRepository.findOne({ where: { name: dto.name } });
        if (existing) {
            throw new ConflictException(`Ya existe un rol funcional con nombre '${dto.name}'`);
        }

        const role = this.rolesRepository.create({ name: dto.name, description: dto.description });
        return this.rolesRepository.save(role);
    }

    async assignRoleToUser(roleId: string, userId: string): Promise<UserFunctionalRole> {
        // Validar existencia de rol
        const role = await this.rolesRepository.findOne({ where: { id: roleId } });
        if (!role) {
            throw new NotFoundException(`Rol funcional con ID ${roleId} no encontrado`);
        }

        // Validar existencia de usuario (o crearlo si es referencia externa)
        // Nota: Asumimos que el usuario ya debería existir en user_references por sincronización,
        // pero si no, podríamos verificar contra Auth Service. Por ahora validamos localmente.
        const user = await this.userReferenceRepository.findOne({ where: { user_id: userId } });
        if (!user) {
            throw new NotFoundException(`Usuario con ID ${userId} no encontrado en referencias locales`);
        }

        // Verificar si ya tiene el rol
        const existingAssignment = await this.userRolesRepository.findOne({
            where: { role_id: roleId, user_id: userId },
        });

        if (existingAssignment) {
            throw new ConflictException('El usuario ya tiene asignado este rol funcional');
        }

        const assignment = this.userRolesRepository.create({
            role_id: roleId,
            user_id: userId,
        });

        return this.userRolesRepository.save(assignment);
    }

    async revokeRoleFromUser(roleId: string, userId: string): Promise<void> {
        const result = await this.userRolesRepository.delete({
            role_id: roleId,
            user_id: userId,
        });

        if (result.affected === 0) {
            throw new NotFoundException('Asignación de rol no encontrada');
        }
    }

    async findUsersByRole(roleId: string): Promise<UserFunctionalRole[]> {
        return this.userRolesRepository.find({
            where: { role_id: roleId },
            relations: ['user', 'role'],
        });
    }
}
