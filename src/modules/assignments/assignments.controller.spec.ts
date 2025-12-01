import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentsController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';
import { TransferUserDto } from './dto/transfer-user.dto';

describe('AssignmentsController', () => {
    let controller: AssignmentsController;
    let service: AssignmentsService;

    const mockAssignmentsService = {
        transferUser: jest.fn(),
        getCurrentContext: jest.fn(),
        getUserHistory: jest.fn(),
        getUnitAssignments: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AssignmentsController],
            providers: [
                {
                    provide: AssignmentsService,
                    useValue: mockAssignmentsService,
                },
            ],
        }).compile();

        controller = module.get<AssignmentsController>(AssignmentsController);
        service = module.get<AssignmentsService>(AssignmentsService);

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('transferUser', () => {
        it('debe trasladar usuario exitosamente', async () => {
            const dto: TransferUserDto = {
                user_id: 'user-uuid',
                unit_id: 'unit-uuid',
                position_id: 'position-uuid',
                is_unit_head: false,
            };

            mockAssignmentsService.transferUser.mockResolvedValue(undefined);

            const result = await controller.transferUser(dto);

            expect(result).toEqual({ message: 'Usuario trasladado exitosamente' });
            expect(service.transferUser).toHaveBeenCalledWith(dto);
        });
    });

    describe('getCurrentContext', () => {
        it('debe retornar contexto actual del usuario', async () => {
            const userId = 'user-uuid';
            const mockContext = {
                unit_id: 'unit-uuid',
                unit_name: 'Dirección General',
                position_name: 'Coordinador',
                is_unit_head: false,
            };

            mockAssignmentsService.getCurrentContext.mockResolvedValue(mockContext);

            const result = await controller.getCurrentContext(userId);

            expect(result).toEqual(mockContext);
            expect(service.getCurrentContext).toHaveBeenCalledWith(userId);
        });

        it('debe retornar null si usuario no tiene asignación activa', async () => {
            const userId = 'user-uuid';

            mockAssignmentsService.getCurrentContext.mockResolvedValue(null);

            const result = await controller.getCurrentContext(userId);

            expect(result).toBeNull();
            expect(service.getCurrentContext).toHaveBeenCalledWith(userId);
        });
    });

    describe('getUserHistory', () => {
        it('debe retornar historial completo sin fecha', async () => {
            const userId = 'user-uuid';
            const mockHistory = [
                {
                    id: 'a2',
                    user_id: userId,
                    start_date: new Date('2024-06-01'),
                    end_date: null,
                },
                {
                    id: 'a1',
                    user_id: userId,
                    start_date: new Date('2024-01-01'),
                    end_date: new Date('2024-05-31'),
                },
            ];

            mockAssignmentsService.getUserHistory.mockResolvedValue(mockHistory);

            const result = await controller.getUserHistory(userId);

            expect(result).toEqual(mockHistory);
            expect(service.getUserHistory).toHaveBeenCalledWith(userId, undefined);
        });

        it('debe retornar historial en fecha específica', async () => {
            const userId = 'user-uuid';
            const date = '2024-03-15';
            const mockAssignment = {
                id: 'a1',
                user_id: userId,
                start_date: new Date('2024-01-01'),
                end_date: new Date('2024-05-31'),
            };

            mockAssignmentsService.getUserHistory.mockResolvedValue([mockAssignment]);

            const result = await controller.getUserHistory(userId, date);

            expect(result).toEqual([mockAssignment]);
            expect(service.getUserHistory).toHaveBeenCalledWith(userId, date);
        });
    });

    describe('getUnitAssignments', () => {
        it('debe retornar solo asignaciones activas por defecto', async () => {
            const unitId = 'unit-uuid';
            const mockAssignments = [
                { id: 'a1', unit_id: unitId, end_date: null },
                { id: 'a2', unit_id: unitId, end_date: null },
            ];

            mockAssignmentsService.getUnitAssignments.mockResolvedValue(mockAssignments);

            const result = await controller.getUnitAssignments(unitId);

            expect(result).toEqual(mockAssignments);
            expect(service.getUnitAssignments).toHaveBeenCalledWith(unitId, true);
        });

        it('debe retornar solo asignaciones activas cuando activeOnly=true', async () => {
            const unitId = 'unit-uuid';
            const mockAssignments = [{ id: 'a1', unit_id: unitId, end_date: null }];

            mockAssignmentsService.getUnitAssignments.mockResolvedValue(mockAssignments);

            const result = await controller.getUnitAssignments(unitId, 'true');

            expect(result).toEqual(mockAssignments);
            expect(service.getUnitAssignments).toHaveBeenCalledWith(unitId, true);
        });

        it('debe retornar todas las asignaciones cuando activeOnly=false', async () => {
            const unitId = 'unit-uuid';
            const mockAssignments = [
                { id: 'a1', unit_id: unitId, end_date: null },
                { id: 'a2', unit_id: unitId, end_date: new Date() },
            ];

            mockAssignmentsService.getUnitAssignments.mockResolvedValue(mockAssignments);

            const result = await controller.getUnitAssignments(unitId, 'false');

            expect(result).toEqual(mockAssignments);
            expect(service.getUnitAssignments).toHaveBeenCalledWith(unitId, false);
        });
    });
});
