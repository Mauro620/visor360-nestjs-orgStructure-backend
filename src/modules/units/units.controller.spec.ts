import { Test, TestingModule } from '@nestjs/testing';
import { UnitsController } from './units.controller';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { RenameUnitDto } from './dto/rename-unit.dto';

describe('UnitsController', () => {
    let controller: UnitsController;
    let service: UnitsService;

    const mockUnitsService = {
        createUnit: jest.fn(),
        renameUnit: jest.fn(),
        getUnitHistory: jest.fn(),
        getUnitTree: jest.fn(),
        getUnitById: jest.fn(),
        getAllUnits: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UnitsController],
            providers: [
                {
                    provide: UnitsService,
                    useValue: mockUnitsService,
                },
            ],
        }).compile();

        controller = module.get<UnitsController>(UnitsController);
        service = module.get<UnitsService>(UnitsService);

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('createUnit', () => {
        it('debe crear una unidad administrativa', async () => {
            const dto: CreateUnitDto = {
                code: 'AGN-001',
                name: 'Dirección General',
                act_admin_source: 'Resolución 123-2024',
            };

            const mockResult = {
                id: 'uuid-1',
                ...dto,
                current_name: dto.name,
            };

            mockUnitsService.createUnit.mockResolvedValue(mockResult);

            const result = await controller.createUnit(dto);

            expect(result).toEqual(mockResult);
            expect(service.createUnit).toHaveBeenCalledWith(dto);
        });
    });

    describe('renameUnit', () => {
        it('debe renombrar una unidad', async () => {
            const unitId = 'uuid-1';
            const dto: RenameUnitDto = {
                new_name: 'Dirección Ejecutiva',
                act_admin_source: 'Resolución 456-2024',
            };

            mockUnitsService.renameUnit.mockResolvedValue(undefined);

            const result = await controller.renameUnit(unitId, dto);

            expect(result).toEqual({ message: 'Unidad renombrada exitosamente' });
            expect(service.renameUnit).toHaveBeenCalledWith(unitId, dto);
        });
    });

    describe('getUnitHistory', () => {
        it('debe retornar historial de la unidad', async () => {
            const unitId = 'uuid-1';
            const mockHistory = [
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

            mockUnitsService.getUnitHistory.mockResolvedValue(mockHistory);

            const result = await controller.getUnitHistory(unitId);

            expect(result).toEqual(mockHistory);
            expect(service.getUnitHistory).toHaveBeenCalledWith(unitId);
        });
    });

    describe('getUnitTree', () => {
        it('debe retornar árbol jerárquico de unidades', async () => {
            const mockTree = [
                {
                    id: 'unit-1',
                    code: 'AGN-001',
                    current_name: 'Dirección General',
                    parent_unit_id: null,
                    children: [
                        {
                            id: 'unit-2',
                            code: 'AGN-002',
                            current_name: 'Subdirección',
                            parent_unit_id: 'unit-1',
                        },
                    ],
                },
            ];

            mockUnitsService.getUnitTree.mockResolvedValue(mockTree);

            const result = await controller.getUnitTree();

            expect(result).toEqual(mockTree);
            expect(service.getUnitTree).toHaveBeenCalled();
        });
    });

    describe('getUnitById', () => {
        it('debe retornar unidad por ID', async () => {
            const unitId = 'uuid-1';
            const mockUnit = {
                id: unitId,
                code: 'AGN-001',
                current_name: 'Dirección General',
            };

            mockUnitsService.getUnitById.mockResolvedValue(mockUnit);

            const result = await controller.getUnitById(unitId);

            expect(result).toEqual(mockUnit);
            expect(service.getUnitById).toHaveBeenCalledWith(unitId);
        });
    });

    describe('getAllUnits', () => {
        it('debe retornar todas las unidades', async () => {
            const mockUnits = [
                { id: '1', code: 'AGN-001', current_name: 'Dirección General' },
                { id: '2', code: 'AGN-002', current_name: 'Subdirección' },
            ];

            mockUnitsService.getAllUnits.mockResolvedValue(mockUnits);

            const result = await controller.getAllUnits();

            expect(result).toEqual(mockUnits);
            expect(service.getAllUnits).toHaveBeenCalled();
        });
    });
});
