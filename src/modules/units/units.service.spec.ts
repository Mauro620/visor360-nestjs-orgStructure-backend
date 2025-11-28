import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UnitsService } from './units.service';
import { AdministrativeUnit, UnitStatus } from '../../entities/administrative-unit.entity';
import { UnitValidity } from '../../entities/unit-validity.entity';
import { CreateUnitDto } from './dto/create-unit.dto';
import { RenameUnitDto } from './dto/rename-unit.dto';

describe('UnitsService', () => {
    let service: UnitsService;
    let unitRepo: Repository<AdministrativeUnit>;
    let validityRepo: Repository<UnitValidity>;
    let dataSource: DataSource;

    // Mock repositories
    const mockUnitRepo = {
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
    };

    const mockValidityRepo = {
        findOne: jest.fn(),
        find: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
    };

    // Mock DataSource con transacciones
    const mockDataSource = {
        transaction: jest.fn((callback) => callback(mockTransactionManager)),
    };

    const mockTransactionManager = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UnitsService,
                {
                    provide: getRepositoryToken(AdministrativeUnit),
                    useValue: mockUnitRepo,
                },
                {
                    provide: getRepositoryToken(UnitValidity),
                    useValue: mockValidityRepo,
                },
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
            ],
        }).compile();

        service = module.get<UnitsService>(UnitsService);
        unitRepo = module.get<Repository<AdministrativeUnit>>(getRepositoryToken(AdministrativeUnit));
        validityRepo = module.get<Repository<UnitValidity>>(getRepositoryToken(UnitValidity));
        dataSource = module.get<DataSource>(DataSource);

        // Reset mocks
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createUnit', () => {
        it('debe crear una unidad con su primer registro de validez', async () => {
            const dto: CreateUnitDto = {
                code: 'AGN-001',
                name: 'Dirección General',
                act_admin_source: 'Resolución 123-2024',
            };

            const mockUnit: Partial<AdministrativeUnit> = {
                id: 'uuid-1',
                code: dto.code,
                current_name: dto.name,
                status: UnitStatus.ACTIVE,
            };

            mockUnitRepo.findOne.mockResolvedValue(null); // No existe código duplicado
            mockTransactionManager.create.mockReturnValueOnce(mockUnit);
            mockTransactionManager.save.mockResolvedValueOnce(mockUnit);
            mockTransactionManager.save.mockResolvedValueOnce({});

            const result = await service.createUnit(dto);

            expect(result).toEqual(mockUnit);
            expect(mockUnitRepo.findOne).toHaveBeenCalledWith({ where: { code: dto.code } });
            expect(mockDataSource.transaction).toHaveBeenCalled();
        });

        it('debe lanzar ConflictException si el código ya existe', async () => {
            const dto: CreateUnitDto = {
                code: 'AGN-001',
                name: 'Dirección General',
                act_admin_source: 'Resolución 123-2024',
            };

            mockUnitRepo.findOne.mockResolvedValue({ id: 'existing-uuid' });

            await expect(service.createUnit(dto)).rejects.toThrow(ConflictException);
        });

        it('debe lanzar NotFoundException si la unidad padre no existe', async () => {
            const dto: CreateUnitDto = {
                code: 'AGN-002',
                name: 'Subdirección',
                parent_unit_id: 'non-existent-uuid',
                act_admin_source: 'Resolución 123-2024',
            };

            mockUnitRepo.findOne.mockResolvedValueOnce(null); // Para el código
            mockUnitRepo.findOne.mockResolvedValueOnce(null); // Para el padre

            await expect(service.createUnit(dto)).rejects.toThrow(NotFoundException);
        });
    });

    describe('renameUnit', () => {
        it('debe renombrar una unidad creando nueva validez', async () => {
            const unitId = 'uuid-1';
            const dto: RenameUnitDto = {
                new_name: 'Dirección Ejecutiva',
                act_admin_source: 'Resolución 456-2024',
            };

            const mockUnit: Partial<AdministrativeUnit> = {
                id: unitId,
                code: 'AGN-001',
                current_name: 'Dirección General',
            };

            const mockCurrentValidity: Partial<UnitValidity> = {
                id: 'validity-1',
                unit_id: unitId,
                valid_name: 'Dirección General',
                start_date: new Date('2024-01-01'),
                end_date: null,
            };

            mockUnitRepo.findOne.mockResolvedValue(mockUnit);
            mockTransactionManager.findOne.mockResolvedValue(mockCurrentValidity);
            mockTransactionManager.save.mockResolvedValue({});

            await service.renameUnit(unitId, dto);

            // Verificar que se cerró la validez actual
            expect(mockTransactionManager.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    id: 'validity-1',
                    end_date: expect.any(Date),
                }),
            );

            // Verificar que se creó nueva validez
            expect(mockTransactionManager.create).toHaveBeenCalledWith(UnitValidity, {
                unit_id: unitId,
                valid_name: dto.new_name,
                start_date: expect.any(Date),
                end_date: null,
                act_admin_source: dto.act_admin_source,
            });

            // Verificar que se actualizó el puntero denormalizado
            expect(mockTransactionManager.save).toHaveBeenCalledWith(
                expect.objectContaining({
                    current_name: dto.new_name,
                }),
            );
        });

        it('debe lanzar NotFoundException si la unidad no existe', async () => {
            const dto: RenameUnitDto = {
                new_name: 'Nuevo Nombre',
                act_admin_source: 'Resolución 789-2024',
            };

            mockUnitRepo.findOne.mockResolvedValue(null);

            await expect(service.renameUnit('non-existent-uuid', dto)).rejects.toThrow(
                NotFoundException,
            );
        });

        it('debe lanzar ConflictException si no hay validez activa', async () => {
            const unitId = 'uuid-1';
            const dto: RenameUnitDto = {
                new_name: 'Nuevo Nombre',
                act_admin_source: 'Resolución 789-2024',
            };

            mockUnitRepo.findOne.mockResolvedValue({ id: unitId });
            mockTransactionManager.findOne.mockResolvedValue(null); // No hay validez activa

            await expect(service.renameUnit(unitId, dto)).rejects.toThrow(ConflictException);
        });
    });

    describe('getUnitHistory', () => {
        it('debe retornar historial de validez ordenado por fecha', async () => {
            const unitId = 'uuid-1';
            const mockHistory: Partial<UnitValidity>[] = [
                {
                    id: 'v2',
                    unit_id: unitId,
                    valid_name: 'Dirección Ejecutiva',
                    start_date: new Date('2024-06-01'),
                    end_date: null,
                },
                {
                    id: 'v1',
                    unit_id: unitId,
                    valid_name: 'Dirección General',
                    start_date: new Date('2024-01-01'),
                    end_date: new Date('2024-05-31'),
                },
            ];

            mockUnitRepo.findOne.mockResolvedValue({ id: unitId });
            mockValidityRepo.find.mockResolvedValue(mockHistory);

            const result = await service.getUnitHistory(unitId);

            expect(result).toEqual(mockHistory);
            expect(mockValidityRepo.find).toHaveBeenCalledWith({
                where: { unit_id: unitId },
                order: { start_date: 'DESC' },
            });
        });

        it('debe lanzar NotFoundException si la unidad no existe', async () => {
            mockUnitRepo.findOne.mockResolvedValue(null);

            await expect(service.getUnitHistory('non-existent-uuid')).rejects.toThrow(
                NotFoundException,
            );
        });
    });

    describe('getUnitTree', () => {
        it('debe retornar árbol de unidades activas', async () => {
            const mockTree: Partial<AdministrativeUnit>[] = [
                {
                    id: 'unit-1',
                    code: 'AGN-001',
                    current_name: 'Dirección General',
                    parent_unit_id: null,
                },
                {
                    id: 'unit-2',
                    code: 'AGN-002',
                    current_name: 'Subdirección',
                    parent_unit_id: 'unit-1',
                },
            ];

            mockUnitRepo.find.mockResolvedValue(mockTree);

            const result = await service.getUnitTree();

            expect(result).toEqual(mockTree);
            expect(mockUnitRepo.find).toHaveBeenCalledWith({
                where: { status: UnitStatus.ACTIVE },
                relations: ['children', 'parent'],
                order: { code: 'ASC' },
            });
        });
    });
});
