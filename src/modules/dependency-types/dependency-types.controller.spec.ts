import { Test, TestingModule } from '@nestjs/testing';
import { DependencyTypesController } from './dependency-types.controller';
import { DependencyTypesService } from './dependency-types.service';

describe('DependencyTypesController', () => {
    let controller: DependencyTypesController;
    let service: DependencyTypesService;

    const mockDependencyTypesService = {
        findAll: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [DependencyTypesController],
            providers: [
                {
                    provide: DependencyTypesService,
                    useValue: mockDependencyTypesService,
                },
            ],
        }).compile();

        controller = module.get<DependencyTypesController>(DependencyTypesController);
        service = module.get<DependencyTypesService>(DependencyTypesService);

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('findAll', () => {
        it('debe retornar todos los tipos de dependencia', async () => {
            const mockTypes = [
                { id: '1', name: 'Adscrita', description: 'Dependencia adscrita' },
                { id: '2', name: 'Funcional', description: 'Dependencia funcional' },
                { id: '3', name: 'Jerárquica', description: 'Dependencia jerárquica' },
            ];

            mockDependencyTypesService.findAll.mockResolvedValue(mockTypes);

            const result = await controller.findAll();

            expect(result).toEqual(mockTypes);
            expect(service.findAll).toHaveBeenCalled();
        });

        it('debe retornar array vacío si no hay tipos', async () => {
            mockDependencyTypesService.findAll.mockResolvedValue([]);

            const result = await controller.findAll();

            expect(result).toEqual([]);
            expect(service.findAll).toHaveBeenCalled();
        });
    });
});
