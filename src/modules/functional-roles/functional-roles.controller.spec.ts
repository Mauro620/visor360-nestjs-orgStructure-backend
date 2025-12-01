import { Test, TestingModule } from '@nestjs/testing';
import { FunctionalRolesController } from './functional-roles.controller';
import { FunctionalRolesService } from './functional-roles.service';

describe('FunctionalRolesController', () => {
    let controller: FunctionalRolesController;
    let service: FunctionalRolesService;

    const mockFunctionalRolesService = {
        findAll: jest.fn(),
        assignRoleToUser: jest.fn(),
        revokeRoleFromUser: jest.fn(),
        findUsersByRole: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [FunctionalRolesController],
            providers: [
                {
                    provide: FunctionalRolesService,
                    useValue: mockFunctionalRolesService,
                },
            ],
        }).compile();

        controller = module.get<FunctionalRolesController>(FunctionalRolesController);
        service = module.get<FunctionalRolesService>(FunctionalRolesService);

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('findAll', () => {
        it('debe retornar todos los roles funcionales', async () => {
            const mockRoles = [
                { id: '1', name: 'Administrador', description: 'Admin role' },
                { id: '2', name: 'Usuario', description: 'User role' },
            ];

            mockFunctionalRolesService.findAll.mockResolvedValue(mockRoles);

            const result = await controller.findAll();

            expect(result).toEqual(mockRoles);
            expect(service.findAll).toHaveBeenCalled();
        });
    });

    describe('assignRole', () => {
        it('debe asignar rol a usuario', async () => {
            const roleId = 'role-uuid';
            const userId = 'user-uuid';
            const mockAssignment = {
                role_id: roleId,
                user_id: userId,
            };

            mockFunctionalRolesService.assignRoleToUser.mockResolvedValue(mockAssignment);

            const result = await controller.assignRole(roleId, userId);

            expect(result).toEqual(mockAssignment);
            expect(service.assignRoleToUser).toHaveBeenCalledWith(roleId, userId);
        });
    });

    describe('revokeRole', () => {
        it('debe revocar rol de usuario', async () => {
            const roleId = 'role-uuid';
            const userId = 'user-uuid';

            mockFunctionalRolesService.revokeRoleFromUser.mockResolvedValue(undefined);

            await controller.revokeRole(roleId, userId);

            expect(service.revokeRoleFromUser).toHaveBeenCalledWith(roleId, userId);
        });
    });

    describe('findUsersByRole', () => {
        it('debe retornar usuarios con un rol específico', async () => {
            const roleId = 'role-uuid';
            const mockUsers = [
                { role_id: roleId, user_id: 'user-1' },
                { role_id: roleId, user_id: 'user-2' },
            ];

            mockFunctionalRolesService.findUsersByRole.mockResolvedValue(mockUsers);

            const result = await controller.findUsersByRole(roleId);

            expect(result).toEqual(mockUsers);
            expect(service.findUsersByRole).toHaveBeenCalledWith(roleId);
        });
    });
});
