import { Test, TestingModule } from '@nestjs/testing';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { CreatePositionDto } from './dto/create-position.dto';

describe('PositionsController', () => {
    let controller: PositionsController;
    let service: PositionsService;

    const mockPositionsService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PositionsController],
            providers: [
                {
                    provide: PositionsService,
                    useValue: mockPositionsService,
                },
            ],
        }).compile();

        controller = module.get<PositionsController>(PositionsController);
        service = module.get<PositionsService>(PositionsService);

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        it('debe crear un cargo funcional', async () => {
            const dto: CreatePositionDto = {
                name: 'Coordinador',
                level: 3,
            };

            const mockResult = {
                id: 'uuid-1',
                ...dto,
            };

            mockPositionsService.create.mockResolvedValue(mockResult);

            const result = await controller.create(dto);

            expect(result).toEqual(mockResult);
            expect(service.create).toHaveBeenCalledWith(dto);
        });
    });

    describe('findAll', () => {
        it('debe retornar todos los cargos', async () => {
            const mockPositions = [
                { id: '1', name: 'Director', level: 1 },
                { id: '2', name: 'Coordinador', level: 3 },
            ];

            mockPositionsService.findAll.mockResolvedValue(mockPositions);

            const result = await controller.findAll();

            expect(result).toEqual(mockPositions);
            expect(service.findAll).toHaveBeenCalled();
        });
    });

    describe('findOne', () => {
        it('debe retornar un cargo por ID', async () => {
            const positionId = 'uuid-1';
            const mockPosition = {
                id: positionId,
                name: 'Coordinador',
                level: 3,
            };

            mockPositionsService.findOne.mockResolvedValue(mockPosition);

            const result = await controller.findOne(positionId);

            expect(result).toEqual(mockPosition);
            expect(service.findOne).toHaveBeenCalledWith(positionId);
        });
    });

    describe('update', () => {
        it('debe actualizar un cargo', async () => {
            const positionId = 'uuid-1';
            const dto: Partial<CreatePositionDto> = {
                name: 'Coordinador Senior',
            };

            const mockUpdated = {
                id: positionId,
                name: 'Coordinador Senior',
                level: 3,
            };

            mockPositionsService.update.mockResolvedValue(mockUpdated);

            const result = await controller.update(positionId, dto);

            expect(result).toEqual(mockUpdated);
            expect(service.update).toHaveBeenCalledWith(positionId, dto);
        });
    });

    describe('remove', () => {
        it('debe eliminar un cargo', async () => {
            const positionId = 'uuid-1';

            mockPositionsService.remove.mockResolvedValue(undefined);

            await controller.remove(positionId);

            expect(service.remove).toHaveBeenCalledWith(positionId);
        });
    });
});
