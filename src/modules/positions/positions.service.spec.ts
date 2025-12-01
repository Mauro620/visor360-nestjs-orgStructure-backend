import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { FunctionalPosition } from '../../entities/functional-position.entity';
import { CreatePositionDto } from './dto/create-position.dto';

describe('PositionsService', () => {
    let service: PositionsService;
    let positionRepo: Repository<FunctionalPosition>;

    const mockPositionRepo = {
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
        findOne: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PositionsService,
                {
                    provide: getRepositoryToken(FunctionalPosition),
                    useValue: mockPositionRepo,
                },
            ],
        }).compile();

        service = module.get<PositionsService>(PositionsService);
        positionRepo = module.get<Repository<FunctionalPosition>>(
            getRepositoryToken(FunctionalPosition),
        );

        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('debe crear un cargo funcional exitosamente', async () => {
            const dto: CreatePositionDto = {
                name: 'Coordinador',
                level: 3,
            };

            const mockPosition: Partial<FunctionalPosition> = {
                id: 'uuid-1',
                name: dto.name,
                level: dto.level,
            };

            mockPositionRepo.create.mockReturnValue(mockPosition);
            mockPositionRepo.save.mockResolvedValue(mockPosition);

            const result = await service.create(dto);

            expect(result).toEqual(mockPosition);
            expect(mockPositionRepo.create).toHaveBeenCalledWith(dto);
            expect(mockPositionRepo.save).toHaveBeenCalledWith(mockPosition);
        });

        it('debe crear cargo con descripción opcional', async () => {
            const dto: CreatePositionDto = {
                name: 'Director',
                level: 1,
                description: 'Cargo de dirección ejecutiva',
            };

            const mockPosition: Partial<FunctionalPosition> = {
                id: 'uuid-2',
                ...dto,
            };

            mockPositionRepo.create.mockReturnValue(mockPosition);
            mockPositionRepo.save.mockResolvedValue(mockPosition);

            const result = await service.create(dto);

            expect(result).toEqual(mockPosition);
            expect(mockPositionRepo.create).toHaveBeenCalledWith(dto);
        });
    });

    describe('findAll', () => {
        it('debe retornar todos los cargos ordenados por nivel y nombre', async () => {
            const mockPositions: Partial<FunctionalPosition>[] = [
                { id: '1', name: 'Director', level: 1 },
                { id: '2', name: 'Subdirector', level: 2 },
                { id: '3', name: 'Coordinador', level: 3 },
            ];

            mockPositionRepo.find.mockResolvedValue(mockPositions);

            const result = await service.findAll();

            expect(result).toEqual(mockPositions);
            expect(mockPositionRepo.find).toHaveBeenCalledWith({
                order: { level: 'ASC', name: 'ASC' },
            });
        });

        it('debe retornar array vacío si no hay cargos', async () => {
            mockPositionRepo.find.mockResolvedValue([]);

            const result = await service.findAll();

            expect(result).toEqual([]);
        });
    });

    describe('findOne', () => {
        it('debe retornar un cargo por ID', async () => {
            const mockPosition: Partial<FunctionalPosition> = {
                id: 'uuid-1',
                name: 'Coordinador',
                level: 3,
            };

            mockPositionRepo.findOne.mockResolvedValue(mockPosition);

            const result = await service.findOne('uuid-1');

            expect(result).toEqual(mockPosition);
            expect(mockPositionRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'uuid-1' },
            });
        });

        it('debe lanzar NotFoundException si el cargo no existe', async () => {
            mockPositionRepo.findOne.mockResolvedValue(null);

            await expect(service.findOne('non-existent-id')).rejects.toThrow(
                NotFoundException,
            );
            await expect(service.findOne('non-existent-id')).rejects.toThrow(
                'Cargo con ID non-existent-id no encontrado',
            );
        });
    });

    describe('update', () => {
        it('debe actualizar un cargo exitosamente', async () => {
            const updateDto: Partial<CreatePositionDto> = {
                name: 'Coordinador Senior',
                description: 'Actualizado',
            };

            const mockExistingPosition: Partial<FunctionalPosition> = {
                id: 'uuid-1',
                name: 'Coordinador',
                level: 3,
            };

            const mockUpdatedPosition: Partial<FunctionalPosition> = {
                id: 'uuid-1',
                name: 'Coordinador Senior',
                level: 3,
                description: 'Actualizado',
            };

            mockPositionRepo.findOne.mockResolvedValue(mockExistingPosition);
            mockPositionRepo.save.mockResolvedValue(mockUpdatedPosition);

            const result = await service.update('uuid-1', updateDto);

            expect(result).toEqual(mockUpdatedPosition);
            expect(mockPositionRepo.save).toHaveBeenCalled();
        });

        it('debe lanzar NotFoundException al actualizar cargo inexistente', async () => {
            mockPositionRepo.findOne.mockResolvedValue(null);

            await expect(
                service.update('non-existent-id', { name: 'Nuevo Nombre' }),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('remove', () => {
        it('debe eliminar un cargo exitosamente', async () => {
            const mockPosition: Partial<FunctionalPosition> = {
                id: 'uuid-1',
                name: 'Coordinador',
                level: 3,
            };

            mockPositionRepo.findOne.mockResolvedValue(mockPosition);
            mockPositionRepo.remove.mockResolvedValue(mockPosition);

            await service.remove('uuid-1');

            expect(mockPositionRepo.findOne).toHaveBeenCalledWith({
                where: { id: 'uuid-1' },
            });
            expect(mockPositionRepo.remove).toHaveBeenCalledWith(mockPosition);
        });

        it('debe lanzar NotFoundException al eliminar cargo inexistente', async () => {
            mockPositionRepo.findOne.mockResolvedValue(null);

            await expect(service.remove('non-existent-id')).rejects.toThrow(
                NotFoundException,
            );
        });
    });
});
