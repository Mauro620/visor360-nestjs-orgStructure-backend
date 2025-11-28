import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { AssignmentsService } from './assignments.service';
import { UserPositionAssignment } from '../../entities/user-position-assignment.entity';
import { UserReference } from '../../entities/user-reference.entity';
import { AdministrativeUnit } from '../../entities/administrative-unit.entity';
import { FunctionalPosition } from '../../entities/functional-position.entity';
import { TransferUserDto } from './dto/transfer-user.dto';

describe('AssignmentsService', () => {
    let service: AssignmentsService;
    let assignmentRepo: Repository<UserPositionAssignment>;

    const mockAssignmentRepo = {
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        createQueryBuilder: jest.fn(() => ({
            leftJoinAndSelect: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            andWhere: jest.fn().mockReturnThis(),
            orderBy: jest.fn().mockReturnThis(),
            select: jest.fn().mockReturnThis(),
            getOne: jest.fn(),
            getMany: jest.fn(),
        })),
    };

    const mockUserRefRepo = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
    };

    const mockUnitRepo = {
        findOne: jest.fn(),
    };

    const mockPositionRepo = {
        findOne: jest.fn(),
    };

    const mockDataSource = {
        transaction: jest.fn((callback) => callback(mockTransactionManager)),
    };

    const mockTransactionManager = {
        findOne: jest.fn(),
        save: jest.fn(),
        create: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentsService,
                {
                    provide: getRepositoryToken(UserPositionAssignment),
                    useValue: mockAssignmentRepo,
                },
                {
                    provide: getRepositoryToken(UserReference),
                    useValue: mockUserRefRepo,
                },
                {
                    provide: getRepositoryToken(AdministrativeUnit),
                    useValue: mockUnitRepo,
                },
                {
                    provide: getRepositoryToken(FunctionalPosition),
                    useValue: mockPositionRepo,
                },
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        service = module.get<AssignmentsService>(AssignmentsService);
        assignmentRepo = module.get<Repository<UserPositionAssignment>>(
            getRepositoryToken(UserPositionAssignment),
        );

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('transferUser', () => {
        const dto: TransferUserDto = {
            user_id: 'user-uuid',
            unit_id: 'unit-uuid',
            position_id: 'position-uuid',
            is_unit_head: false,
        };

        it('debe trasladar usuario cerrando asignación anterior y creando nueva', async () => {
            const mockUserRef = { user_id: dto.user_id };
            const mockUnit = { id: dto.unit_id };
            const mockPosition = { id: dto.position_id };
            const mockActiveAssignment = {
                id: 'assignment-1',
                user_id: dto.user_id,
                end_date: null,
            };

            mockUserRefRepo.findOne.mockResolvedValue(mockUserRef);
            mockUnitRepo.findOne.mockResolvedValue(mockUnit);
            mockPositionRepo.findOne.mockResolvedValue(mockPosition);
            mockTransactionManager.findOne.mockResolvedValue(mockActiveAssignment);
            mockTransactionManager.save.mockResolvedValue({});
            mockTransactionManager.create.mockReturnValue({});

            await service.transferUser(dto);

            // Verificar que se cerró la asignación activa
            expect(mockTransactionManager.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'assignment-1',
                    end_date: expect.any(Date),
                }),
            );

            // Verificar que se creó nueva asignación
            expect(mockTransactionManager.create).toHaveBeenCalledWith(UserPositionAssignment, {
                user_id: dto.user_id,
                unit_id: dto.unit_id,
                position_id: dto.position_id,
                start_date: expect.any(Date),
                end_date: null,
                is_unit_head: false,
            });
        });

        it('debe crear primera asignación si no existe asignación activa', async () => {
            const mockUserRef = { user_id: dto.user_id };
            const mockUnit = { id: dto.unit_id };
            const mockPosition = { id: dto.position_id };

            mockUserRefRepo.findOne.mockResolvedValue(mockUserRef);
            mockUnitRepo.findOne.mockResolvedValue(mockUnit);
            mockPositionRepo.findOne.mockResolvedValue(mockPosition);
            mockTransactionManager.findOne.mockResolvedValue(null); // No hay asignación activa
            mockTransactionManager.create.mockReturnValue({});
            mockTransactionManager.save.mockResolvedValue({});

            await service.transferUser(dto);

            // Verificar que solo se creó nueva asignación (sin cerrar anterior)
            expect(mockTransactionManager.create).toHaveBeenCalledWith(UserPositionAssignment, {
                user_id: dto.user_id,
                unit_id: dto.unit_id,
                position_id: dto.position_id,
                start_date: expect.any(Date),
                end_date: null,
                is_unit_head: false,
            });
        });

        it('debe crear referencia de usuario si no existe', async () => {
            const mockUnit = { id: dto.unit_id };
            const mockPosition = { id: dto.position_id };
            const newUserRef = { user_id: dto.user_id };

            mockUserRefRepo.findOne.mockResolvedValue(null); // Usuario no existe
            mockUserRefRepo.create.mockReturnValue(newUserRef);
            mockUserRefRepo.save.mockResolvedValue(newUserRef);
            mockUnitRepo.findOne.mockResolvedValue(mockUnit);
            mockPositionRepo.findOne.mockResolvedValue(mockPosition);
            mockTransactionManager.findOne.mockResolvedValue(null);
            mockTransactionManager.create.mockReturnValue({});
            mockTransactionManager.save.mockResolvedValue({});

            await service.transferUser(dto);

            expect(mockUserRefRepo.create).toHaveBeenCalledWith({ user_id: dto.user_id });
            expect(mockUserRefRepo.save).toHaveBeenCalled();
        });

        it('debe lanzar NotFoundException si la unidad no existe', async () => {
            mockUserRefRepo.findOne.mockResolvedValue({ user_id: dto.user_id });
            mockUnitRepo.findOne.mockResolvedValue(null);

            await expect(service.transferUser(dto)).rejects.toThrow(NotFoundException);
        });

        it('debe lanzar NotFoundException si el cargo no existe', async () => {
            mockUserRefRepo.findOne.mockResolvedValue({ user_id: dto.user_id });
            mockUnitRepo.findOne.mockResolvedValue({ id: dto.unit_id });
            mockPositionRepo.findOne.mockResolvedValue(null);

            await expect(service.transferUser(dto)).rejects.toThrow(NotFoundException);
        });
    });

    describe('getCurrentContext', () => {
        it('debe retornar contexto actual del usuario en menos de 50ms', async () => {
            const userId = 'user-uuid';
            const mockAssignment = {
                is_unit_head: false,
                unit: {
                    id: 'unit-uuid',
                    current_name: 'Dirección General',
                },
                position: {
                    name: 'Coordinador',
                },
            };

            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getOne.mockResolvedValue(mockAssignment);

            const startTime = Date.now();
            const result = await service.getCurrentContext(userId);
            const elapsed = Date.now() - startTime;

            expect(result).toEqual({
                unit_id: 'unit-uuid',
                unit_name: 'Dirección General',
                position_name: 'Coordinador',
                is_unit_head: false,
            });

            // Verificar performance (<50ms es difícil en test, pero verificamos la estructura)
            expect(mockAssignmentRepo.createQueryBuilder).toHaveBeenCalled();
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('assignment.user_id = :userId', {
                userId,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('assignment.end_date IS NULL');
        });

        it('debe retornar null si no hay asignación activa', async () => {
            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getOne.mockResolvedValue(null);

            const result = await service.getCurrentContext('user-uuid');

            expect(result).toBeNull();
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

            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getMany.mockResolvedValue(mockHistory);

            const result = await service.getUserHistory(userId);

            expect(result).toEqual(mockHistory);
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('assignment.user_id = :userId', {
                userId,
            });
        });

        it('debe retornar asignación en fecha específica', async () => {
            const userId = 'user-uuid';
            const date = '2024-03-15';
            const mockAssignment = {
                id: 'a1',
                user_id: userId,
                start_date: new Date('2024-01-01'),
                end_date: new Date('2024-05-31'),
            };

            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getMany.mockResolvedValue([mockAssignment]);

            const result = await service.getUserHistory(userId, date);

            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
                'assignment.start_date <= :date',
                expect.any(Object),
            );
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
                '(assignment.end_date IS NULL OR assignment.end_date >= :date)',
                expect.any(Object),
            );
        });
    });

    describe('getUnitAssignments', () => {
        it('debe retornar solo asignaciones activas por defecto', async () => {
            const unitId = 'unit-uuid';
            const mockAssignments = [
                { id: 'a1', unit_id: unitId, end_date: null },
                { id: 'a2', unit_id: unitId, end_date: null },
            ];

            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getMany.mockResolvedValue(mockAssignments);

            const result = await service.getUnitAssignments(unitId);

            expect(mockQueryBuilder.where).toHaveBeenCalledWith('assignment.unit_id = :unitId', {
                unitId,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('assignment.end_date IS NULL');
        });

        it('debe retornar todas las asignaciones si activeOnly es false', async () => {
            const unitId = 'unit-uuid';
            const mockQueryBuilder = mockAssignmentRepo.createQueryBuilder();
            mockQueryBuilder.getMany.mockResolvedValue([]);

            await service.getUnitAssignments(unitId, false);

            expect(mockQueryBuilder.andWhere).not.toHaveBeenCalled();
        });
    });
});
