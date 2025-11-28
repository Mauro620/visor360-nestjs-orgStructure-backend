import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DependencyType } from '../../entities/dependency-type.entity';
import { DependencyTypesController } from './dependency-types.controller';
import { DependencyTypesService } from './dependency-types.service';

@Module({
    imports: [TypeOrmModule.forFeature([DependencyType])],
    controllers: [DependencyTypesController],
    providers: [DependencyTypesService],
    exports: [DependencyTypesService],
})
export class DependencyTypesModule { }
