import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FunctionalPosition } from '../../entities/functional-position.entity';
import { CreatePositionDto } from './dto/create-position.dto';

@Injectable()
export class PositionsService {
    private readonly logger = new Logger(PositionsService.name);

    constructor(
        @InjectRepository(FunctionalPosition)
        private readonly positionRepo: Repository<FunctionalPosition>,
    ) { }

    async create(dto: CreatePositionDto): Promise<FunctionalPosition> {
        this.logger.log(`Creando cargo: ${dto.name}`);

        const position = this.positionRepo.create(dto);
        const saved = await this.positionRepo.save(position);

        this.logger.log(`Cargo creado exitosamente: ${saved.id}`);
        return saved;
    }

    async findAll(): Promise<FunctionalPosition[]> {
        return await this.positionRepo.find({
            order: { level: 'ASC', name: 'ASC' },
        });
    }

    async findOne(id: string): Promise<FunctionalPosition> {
        const position = await this.positionRepo.findOne({ where: { id } });

        if (!position) {
            throw new NotFoundException(`Cargo con ID ${id} no encontrado`);
        }

        return position;
    }

    async update(id: string, dto: Partial<CreatePositionDto>): Promise<FunctionalPosition> {
        this.logger.log(`Actualizando cargo: ${id}`);

        const position = await this.findOne(id);
        Object.assign(position, dto);
        const updated = await this.positionRepo.save(position);

        this.logger.log(`Cargo actualizado exitosamente: ${id}`);
        return updated;
    }

    async remove(id: string): Promise<void> {
        this.logger.log(`Eliminando cargo: ${id}`);

        const position = await this.findOne(id);
        await this.positionRepo.remove(position);

        this.logger.log(`Cargo eliminado exitosamente: ${id}`);
    }
}
