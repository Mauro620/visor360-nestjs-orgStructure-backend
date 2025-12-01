import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { FunctionalRolesService } from './functional-roles.service';
import { FunctionalRole } from '../../entities/functional-role.entity';
import { UserFunctionalRole } from '../../entities/user-functional-role.entity';
import { UserReference } from '../../entities/user-reference.entity';

describe('FunctionalRolesService', () => {
    let service: FunctionalRolesService;
    let rolesRepo: Repository<FunctionalRole>;
    let userRolesRepo: Repository<UserFunctionalRole>;
    let userRefRepo: Repository<UserReference>;

    const mockRolesRepo = {
        find: jest.fn(),
        findOne: jest.fn(),
    };

    const mockUserRolesRepo = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        delete: jest.fn(),
        find: jest.fn(),
    };

    const mockUserRefRepo = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FunctionalRolesService,
                {
                    provide: getRepositoryToken(FunctionalRole),
                    useValue: mockRolesRepo,
                },
                {
                    provide: getRepositoryToken(UserFunctionalRole),
                    useValue: mockUserRolesRepo,
                },
                {
                    provide: getRepositoryToken(UserReference),
                    useValue: mockUserRefRepo,
                },
            ],
        }).compile();

        service = module.get<FunctionalRolesService>(FunctionalRolesService);
        rolesRepo = module.get<Repository<FunctionalRole>>(
            getRepositoryToken(FunctionalRole),
        );
        userRolesRepo = module.get<Repository<UserFunctionalRole>>(
            getRepositoryToken(UserFunctionalRole),
        );
        userRefRepo = module.get<Repository<UserReference>>(
            getRepositoryToken(UserReference),
        );

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findAll', () => {
        it('debe retornar todos los roles funcionales', async () => {
            const mockRoles: Partial<FunctionalRole>[] = [
                { id: '1', name: 'Administrador', description: 'Admin role' },
                { id: '2', name: 'Usuario', description: 'User role' },
            ];

            mockRolesRepo.find.mockResolvedValue(mockRoles);

            const result = await service.findAll();

            expect(result).toEqual(mockRoles);
            expect(mockRolesRepo.find).toHaveBeenCalled();
        });

        it('debe retornar array vacío si no hay roles', async () => {
            mockRolesRepo.find.mockResolvedValue([]);

            const result = await service.findAll();

            expect(result).toEqual([]);
        });
    });

    describe('assignRoleToUser', () => {
        const roleId = 'role-uuid';
        const userId = 'user-uuid';

        it('debe asignar rol a usuario exitosamente', async () => {
            const mockRole: Partial<FunctionalRole> = {
                id: roleId,
                name: 'Administrador',
            };

            const mockUser: Partial<UserReference> = {
                user_id: userId,
            };

            const mockAssignment: Partial<UserFunctionalRole> = {
                role_id: roleId,
                user_id: userId,
            };

            mockRolesRepo.findOne.mockResolvedValue(mockRole);
            mockUserRefRepo.findOne.mockResolvedValue(mockUser);
            mockUserRolesRepo.findOne.mockResolvedValue(null); // No existe asignación previa
            mockUserRolesRepo.create.mockReturnValue(mockAssignment);
            mockUserRolesRepo.save.mockResolvedValue(mockAssignment);

            const result = await service.assignRoleToUser(roleId, userId);

            expect(result).toEqual(mockAssignment);
            expect(mockRolesRepo.findOne).toHaveBeenCalledWith({ where: { id: roleId } });
            expect(mockUserRefRepo.findOne).toHaveBeenCalledWith({ where: { user_id: userId } });
            expect(mockUserRolesRepo.save).toHaveBeenCalled();
        });

        it('debe lanzar NotFoundException si el rol no existe', async () => {
            mockRolesRepo.findOne.mockResolvedValue(null);

            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                NotFoundException,
            );
            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                `Rol funcional con ID ${roleId} no encontrado`,
            );
        });

        it('debe lanzar NotFoundException si el usuario no existe en referencias locales', async () => {
            const mockRole: Partial<FunctionalRole> = {
                id: roleId,
                name: 'Administrador',
            };

            mockRolesRepo.findOne.mockResolvedValue(mockRole);
            mockUserRefRepo.findOne.mockResolvedValue(null);

            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                NotFoundException,
            );
            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                `Usuario con ID ${userId} no encontrado en referencias locales`,
            );
        });

        it('debe lanzar ConflictException si el usuario ya tiene el rol asignado', async () => {
            const mockRole: Partial<FunctionalRole> = {
                id: roleId,
                name: 'Administrador',
            };

            const mockUser: Partial<UserReference> = {
                user_id: userId,
            };

            const existingAssignment: Partial<UserFunctionalRole> = {
                role_id: roleId,
                user_id: userId,
            };

            mockRolesRepo.findOne.mockResolvedValue(mockRole);
            mockUserRefRepo.findOne.mockResolvedValue(mockUser);
            mockUserRolesRepo.findOne.mockResolvedValue(existingAssignment);

            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                ConflictException,
            );
            await expect(service.assignRoleToUser(roleId, userId)).rejects.toThrow(
                'El usuario ya tiene asignado este rol funcional',
            );
        });
    });

    describe('revokeRoleFromUser', () => {
        const roleId = 'role-uuid';
        const userId = 'user-uuid';

        it('debe revocar rol de usuario exitosamente', async () => {
            mockUserRolesRepo.delete.mockResolvedValue({ affected: 1 });

            await service.revokeRoleFromUser(roleId, userId);

            expect(mockUserRolesRepo.delete).toHaveBeenCalledWith({
                role_id: roleId,
                user_id: userId,
            });
        });

        it('debe lanzar NotFoundException si la asignación no existe', async () => {
            mockUserRolesRepo.delete.mockResolvedValue({ affected: 0 });

            await expect(service.revokeRoleFromUser(roleId, userId)).rejects.toThrow(
                NotFoundException,
            );
            await expect(service.revokeRoleFromUser(roleId, userId)).rejects.toThrow(
                'Asignación de rol no encontrada',
            );
        });
    });

    describe('findUsersByRole', () => {
        it('debe retornar usuarios con un rol específico', async () => {
            const roleId = 'role-uuid';
            const mockAssignments: Partial<UserFunctionalRole>[] = [
                {
                    role_id: roleId,
                    user_id: 'user-1',
                },
                {
                    role_id: roleId,
                    user_id: 'user-2',
                },
            ];

            mockUserRolesRepo.find.mockResolvedValue(mockAssignments);

            const result = await service.findUsersByRole(roleId);

            expect(result).toEqual(mockAssignments);
            expect(mockUserRolesRepo.find).toHaveBeenCalledWith({
                where: { role_id: roleId },
                relations: ['user', 'role'],
            });
        });

        it('debe retornar array vacío si no hay usuarios con ese rol', async () => {
            mockUserRolesRepo.find.mockResolvedValue([]);

            const result = await service.findUsersByRole('role-uuid');

            expect(result).toEqual([]);
        });
    });
});
