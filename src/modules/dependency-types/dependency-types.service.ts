import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DependencyType } from '../../entities/dependency-type.entity';

@Injectable()
export class DependencyTypesService {
    constructor(
        @InjectRepository(DependencyType)
        private readonly dependencyTypesRepository: Repository<DependencyType>,
    ) { }

    async findAll(): Promise<DependencyType[]> {
        return this.dependencyTypesRepository.find({
            order: { name: 'ASC' },
        });
    }
}
