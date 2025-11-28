import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, DataSource, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { UserPositionAssignment } from '../../entities/user-position-assignment.entity';
import { UserReference } from '../../entities/user-reference.entity';
import { AdministrativeUnit } from '../../entities/administrative-unit.entity';
import { FunctionalPosition } from '../../entities/functional-position.entity';
import { TransferUserDto } from './dto/transfer-user.dto';

/**
 * DTO para respuesta de contexto actual
 */
export interface CurrentContextResponse {
    unit_id: string;
    unit_name: string;
    position_name: string;
    is_unit_head: boolean;
}

@Injectable()
export class AssignmentsService {
    private readonly logger = new Logger(AssignmentsService.name);

    constructor(
        @InjectRepository(UserPositionAssignment)
        private readonly assignmentRepo: Repository<UserPositionAssignment>,
        @InjectRepository(UserReference)
        private readonly userRefRepo: Repository<UserReference>,
        @InjectRepository(AdministrativeUnit)
        private readonly unitRepo: Repository<AdministrativeUnit>,
        @InjectRepository(FunctionalPosition)
        private readonly positionRepo: Repository<FunctionalPosition>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Trasladar usuario a nueva unidad
     * 
     *  LÓGICA CRÍTICA DE TRASLADO:
     * 1. Busca asignación activa actual (end_date IS NULL)
     * 2. Si existe, la cierra (end_date = NOW)
     * 3. Crea nueva asignación (start_date = NOW, end_date = NULL)
     * 4. Constraint de BD previene asignaciones concurrentes
     */
    async transferUser(dto: TransferUserDto): Promise<void> {
        this.logger.log(`Trasladando usuario ${dto.user_id} a unidad ${dto.unit_id}`);

        // Validar que el usuario exista
        let userRef = await this.userRefRepo.findOne({ where: { user_id: dto.user_id } });
        if (!userRef) {
            // Si no existe referencia, crearla automáticamente
            userRef = this.userRefRepo.create({ user_id: dto.user_id });
            await this.userRefRepo.save(userRef);
            this.logger.log(`Referencia de usuario creada: ${dto.user_id}`);
        }

        // Validar que la unidad exista
        const unit = await this.unitRepo.findOne({ where: { id: dto.unit_id } });
        if (!unit) {
            throw new NotFoundException(`Unidad con ID ${dto.unit_id} no encontrada`);
        }

        // Validar que el cargo exista
        const position = await this.positionRepo.findOne({ where: { id: dto.position_id } });
        if (!position) {
            throw new NotFoundException(`Cargo con ID ${dto.position_id} no encontrado`);
        }

        // Usar transacción para garantizar consistencia
        await this.dataSource.transaction(async (manager) => {
            // PASO 1: Buscar asignación activa
            const activeAssignment = await manager.findOne(UserPositionAssignment, {
                where: {
                    user_id: dto.user_id,
                    end_date: IsNull(),
                },
            });

            // PASO 2: Cerrar asignación activa si existe
            if (activeAssignment) {
                activeAssignment.end_date = new Date();
                await manager.save(activeAssignment);
                this.logger.log(`Asignación cerrada: ${activeAssignment.id}`);
            }

            // PASO 3: Crear nueva asignación
            const newAssignment = manager.create(UserPositionAssignment, {
                user_id: dto.user_id,
                unit_id: dto.unit_id,
                position_id: dto.position_id,
                start_date: new Date(),
                end_date: null, // Asignación activa
                is_unit_head: dto.is_unit_head || false,
            });
            await manager.save(newAssignment);
            this.logger.log(`Nueva asignación creada: ${newAssignment.id}`);
        });

        this.logger.log(`Usuario trasladado exitosamente: ${dto.user_id}`);
    }

    /**
     * Obtener contexto actual del usuario
     * 
     *  HOT PATH - DEBE SER <50ms
     * Optimizado con:
     * - Query específico con JOINs selectivos
     * - Índice parcial en (user_id) WHERE end_date IS NULL
     * - Solo selecciona campos necesarios
     */
    async getCurrentContext(userId: string): Promise<CurrentContextResponse | null> {
        this.logger.log(`Consultando contexto actual de usuario: ${userId}`);

        const startTime = Date.now();

        const assignment = await this.assignmentRepo
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.unit', 'unit')
            .leftJoinAndSelect('assignment.position', 'position')
            .where('assignment.user_id = :userId', { userId })
            .andWhere('assignment.end_date IS NULL') // Índice optimizado para esto
            .select([
                'assignment.is_unit_head',
                'unit.id',
                'unit.current_name',
                'position.name',
            ])
            .getOne();

        const elapsedTime = Date.now() - startTime;
        this.logger.log(`Contexto consultado en ${elapsedTime}ms`);

        if (!assignment) {
            return null;
        }

        return {
            unit_id: assignment.unit.id,
            unit_name: assignment.unit.current_name,
            position_name: assignment.position.name,
            is_unit_head: assignment.is_unit_head,
        };
    }

    /**
     * Obtener historial de asignaciones del usuario
     * Opcionalmente filtrar por una fecha específica
     */
    async getUserHistory(userId: string, date?: string): Promise<UserPositionAssignment[]> {
        this.logger.log(`Consultando historial de usuario: ${userId}`);

        const queryBuilder = this.assignmentRepo
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.unit', 'unit')
            .leftJoinAndSelect('assignment.position', 'position')
            .where('assignment.user_id = :userId', { userId });

        if (date) {
            const queryDate = new Date(date);
            queryBuilder
                .andWhere('assignment.start_date <= :date', { date: queryDate })
                .andWhere('(assignment.end_date IS NULL OR assignment.end_date >= :date)', {
                    date: queryDate,
                });
        }

        return await queryBuilder.orderBy('assignment.start_date', 'DESC').getMany();
    }

    /**
     * Obtener todos los funcionarios de una unidad
     * Opcionalmente solo los activos
     */
    async getUnitAssignments(unitId: string, activeOnly = true): Promise<UserPositionAssignment[]> {
        this.logger.log(`Consultando asignaciones de unidad: ${unitId}`);

        const queryBuilder = this.assignmentRepo
            .createQueryBuilder('assignment')
            .leftJoinAndSelect('assignment.position', 'position')
            .where('assignment.unit_id = :unitId', { unitId });

        if (activeOnly) {
            queryBuilder.andWhere('assignment.end_date IS NULL');
        }

        return await queryBuilder.orderBy('assignment.is_unit_head', 'DESC').getMany();
    }
}
