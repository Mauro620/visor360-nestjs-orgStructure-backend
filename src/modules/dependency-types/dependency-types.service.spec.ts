import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DependencyTypesService } from './dependency-types.service';
import { DependencyType } from '../../entities/dependency-type.entity';

describe('DependencyTypesService', () => {
    let service: DependencyTypesService;
    let repository: Repository<DependencyType>;

    const mockRepository = {
        find: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DependencyTypesService,
                {
                    provide: getRepositoryToken(DependencyType),
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<DependencyTypesService>(DependencyTypesService);
        repository = module.get<Repository<DependencyType>>(
            getRepositoryToken(DependencyType),
        );

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findAll', () => {
        it('debe retornar todos los tipos de dependencia ordenados por nombre', async () => {
            const mockTypes: Partial<DependencyType>[] = [
                { id: '1', name: 'Adscrita', description: 'Dependencia adscrita' },
                { id: '2', name: 'Funcional', description: 'Dependencia funcional' },
                { id: '3', name: 'Jerárquica', description: 'Dependencia jerárquica' },
            ];

            mockRepository.find.mockResolvedValue(mockTypes);

            const result = await service.findAll();

            expect(result).toEqual(mockTypes);
            expect(mockRepository.find).toHaveBeenCalledWith({
                order: { name: 'ASC' },
            });
        });

        it('debe retornar array vacío si no hay tipos', async () => {
            mockRepository.find.mockResolvedValue([]);

            const result = await service.findAll();

            expect(result).toEqual([]);
            expect(mockRepository.find).toHaveBeenCalled();
        });

        it('debe ordenar correctamente por nombre (alfabético)', async () => {
            const mockTypes: Partial<DependencyType>[] = [
                { id: '1', name: 'A-Type' },
                { id: '2', name: 'B-Type' },
                { id: '3', name: 'C-Type' },
            ];

            mockRepository.find.mockResolvedValue(mockTypes);

            const result = await service.findAll();

            expect(mockRepository.find).toHaveBeenCalledWith({
                order: { name: 'ASC' },
            });
            expect(result).toEqual(mockTypes);
        });
    });
});
