import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionsController } from './positions.controller';
import { PositionsService } from './positions.service';
import { FunctionalPosition } from '../../entities/functional-position.entity';

@Module({
    imports: [TypeOrmModule.forFeature([FunctionalPosition])],
    controllers: [PositionsController],
    providers: [PositionsService],
    exports: [PositionsService],
})
export class PositionsModule { }
