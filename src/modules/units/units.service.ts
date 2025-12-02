import { Injectable, Logger, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource } from 'typeorm';
import { AdministrativeUnit, UnitStatus } from '../../entities/administrative-unit.entity';
import { UnitValidity } from '../../entities/unit-validity.entity';
import { UserPositionAssignment } from '../../entities/user-position-assignment.entity';
import { CreateUnitDto } from './dto/create-unit.dto';
import { RenameUnitDto } from './dto/rename-unit.dto';

@Injectable()
export class UnitsService {
    private readonly logger = new Logger(UnitsService.name);

    constructor(
        @InjectRepository(AdministrativeUnit)
        private readonly unitRepo: Repository<AdministrativeUnit>,
        @InjectRepository(UnitValidity)
        private readonly validityRepo: Repository<UnitValidity>,
        @InjectRepository(UserPositionAssignment)
        private readonly assignmentRepo: Repository<UserPositionAssignment>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Crear nueva unidad administrativa
     * Crea el registro maestro y el primer registro de validez
     */
    async createUnit(dto: CreateUnitDto): Promise<AdministrativeUnit> {
        this.logger.log(`Creando unidad: ${dto.code}`);

        // Verificar si el código ya existe
        const existing = await this.unitRepo.findOne({ where: { code: dto.code } });
        if (existing) {
            throw new ConflictException(`Ya existe una unidad con código ${dto.code}`);
        }

        // Verificar que la unidad padre exista si se especifica
        if (dto.parent_unit_id) {
            const parent = await this.unitRepo.findOne({ where: { id: dto.parent_unit_id } });
            if (!parent) {
                throw new NotFoundException(`La unidad padre con ID ${dto.parent_unit_id} no existe`);
            }
        }

        // Usar transacción para garantizar consistencia
        return await this.dataSource.transaction(async (manager) => {
            // Crear registro maestro
            const unit = manager.create(AdministrativeUnit, {
                code: dto.code,
                current_name: dto.name,
                parent_unit_id: dto.parent_unit_id || null,
                status: UnitStatus.ACTIVE,
            });
            const savedUnit = await manager.save(unit);

            // Crear primer registro de validez
            const validity = manager.create(UnitValidity, {
                unit_id: savedUnit.id,
                valid_name: dto.name,
                start_date: new Date(),
                end_date: null, // Vigente actualmente
                act_admin_source: dto.act_admin_source,
            });
            await manager.save(validity);

            this.logger.log(`Unidad creada exitosamente: ${savedUnit.id}`);
            return savedUnit;
        });
    }

    /**
     * Renombrar unidad administrativa
     * 
     *  LÓGICA CRÍTICA DE VERSIONAMIENTO:
     * 1. NO hace UPDATE al nombre
     * 2. Cierra la validez actual (end_date = NOW)
     * 3. Crea nueva validez con el nuevo nombre (start_date = NOW, end_date = NULL)
     * 4. Actualiza el puntero denormalizado current_name
     */
    async renameUnit(unitId: string, dto: RenameUnitDto): Promise<void> {
        this.logger.log(`Renombrando unidad: ${unitId} -> ${dto.new_name}`);

        // Verificar que la unidad exista
        const unit = await this.unitRepo.findOne({ where: { id: unitId } });
        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${unitId} no encontrada`);
        }

        // Usar transacción para garantizar consistencia
        await this.dataSource.transaction(async (manager) => {
            // PASO 1: Buscar validez actual (end_date IS NULL)
            const currentValidity = await manager.findOne(UnitValidity, {
                where: {
                    unit_id: unitId,
                    end_date: IsNull(),
                },
            });

            if (!currentValidity) {
                throw new ConflictException(
                    'No se encontró validez activa para esta unidad. Estado inconsistente.',
                );
            }

            // PASO 2: Cerrar validez actual
            currentValidity.end_date = new Date();
            await manager.save(currentValidity);
            this.logger.log(`Validez cerrada: ${currentValidity.id}`);

            // PASO 3: Crear nueva validez
            const newValidity = manager.create(UnitValidity, {
                unit_id: unitId,
                valid_name: dto.new_name,
                start_date: new Date(),
                end_date: null, // Nueva versión vigente
                act_admin_source: dto.act_admin_source,
            });
            await manager.save(newValidity);
            this.logger.log(`Nueva validez creada: ${newValidity.id}`);

            // PASO 4: Actualizar puntero denormalizado
            unit.current_name = dto.new_name;
            await manager.save(unit);
        });

        this.logger.log(`Unidad renombrada exitosamente: ${unitId}`);
    }

    /**
     * Obtener historial completo de nombres de una unidad
     */
    async getUnitHistory(unitId: string): Promise<UnitValidity[]> {
        this.logger.log(`Consultando historial de unidad: ${unitId}`);

        const unit = await this.unitRepo.findOne({ where: { id: unitId } });
        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${unitId} no encontrada`);
        }

        return await this.validityRepo.find({
            where: { unit_id: unitId },
            order: { start_date: 'DESC' },
        });
    }

    /**
     * Cambiar estado de una unidad administrativa
     */
    async changeUnitStatus(unitId: string, dto: { status: UnitStatus }): Promise<void> {
        this.logger.log(`Cambiando estado de unidad ${unitId} a ${dto.status}`);

        const unit = await this.unitRepo.findOne({ where: { id: unitId } });
        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${unitId} no encontrada`);
        }

        unit.status = dto.status;
        await this.unitRepo.save(unit);
    }

    /**
     * Obtener historial de jefaturas para una unidad
     * Opcionalmente filtra por rango de fechas (start_date, end_date)
     */
    async getHeadsHistory(unitId: string, query: { start_date?: string; end_date?: string }) {
        this.logger.log(`Consultando historial de jefes para unidad ${unitId}`);

        const unit = await this.unitRepo.findOne({ where: { id: unitId } });
        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${unitId} no encontrada`);
        }

        const qb = this.assignmentRepo.createQueryBuilder('a')
            .leftJoinAndSelect('a.user', 'user')
            .leftJoinAndSelect('a.position', 'position')
            .where('a.unit_id = :unitId', { unitId })
            .andWhere('a.is_unit_head = true');

        if (query.start_date) {
            const start = new Date(query.start_date);
            qb.andWhere('(a.end_date IS NULL OR a.end_date >= :start)', { start });
        }

        if (query.end_date) {
            const end = new Date(query.end_date);
            qb.andWhere('a.start_date <= :end', { end });
        }

        qb.orderBy('a.start_date', 'DESC');

        return await qb.getMany();
    }

    /**
     * Obtener árbol jerárquico de unidades
     */
    async getUnitTree(): Promise<AdministrativeUnit[]> {
        this.logger.log('Consultando árbol organizacional');

        // Obtener todas las unidades activas con sus relaciones
        return await this.unitRepo.find({
            where: { status: UnitStatus.ACTIVE },
            relations: ['children', 'parent'],
            order: { code: 'ASC' },
        });
    }

    /**
     * Obtener una unidad por ID
     */
    async getUnitById(unitId: string): Promise<AdministrativeUnit> {
        const unit = await this.unitRepo.findOne({
            where: { id: unitId },
            relations: ['parent', 'children'],
        });

        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${unitId} no encontrada`);
        }

        return unit;
    }

    /**
     * Listar todas las unidades
     */
    async getAllUnits(): Promise<AdministrativeUnit[]> {
        return await this.unitRepo.find({
            where: { status: UnitStatus.ACTIVE },
            order: { code: 'ASC' },
        });
    }
}
