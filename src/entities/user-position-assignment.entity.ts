import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { UserReference } from './user-reference.entity';
import { AdministrativeUnit } from './administrative-unit.entity';
import { FunctionalPosition } from './functional-position.entity';

/**
 * UserPositionAssignment - Tabla histórica de asignaciones de funcionarios
 * 
 *  CRÍTICO: Esta tabla implementa el patrón de historicidad temporal para traslados.
 * - NUNCA se hace UPDATE a una asignación existente
 * - Cada traslado CIERRA la asignación anterior (end_date = NOW) y CREA una nueva
 * - end_date = NULL indica la asignación actualmente vigente
 * - Constraint: Un usuario NO puede tener 2 asignaciones activas simultáneamente
 * 
 * Para consultar asignación actual: WHERE user_id = :id AND end_date IS NULL
 * Para consultar histórico: WHERE user_id = :id AND start_date <= :fecha AND (end_date IS NULL OR end_date >= :fecha)
 */
@Entity({ name: 'user_position_assignments', schema: 'orgstructure' })
@Index(['user_id', 'start_date', 'end_date'])
@Index(['unit_id', 'end_date'])
@Index(['user_id', 'end_date'])
// Índice único parcial (se crea en migración):
// CREATE UNIQUE INDEX idx_user_single_active_assignment ON user_position_assignments(user_id) WHERE end_date IS NULL;
export class UserPositionAssignment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserReference, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: UserReference;

    @Column({ type: 'uuid' })
    user_id: string;

    @ManyToOne(() => AdministrativeUnit, (unit) => unit.assignments, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'unit_id' })
    unit: AdministrativeUnit;

    @Column({ type: 'uuid' })
    unit_id: string;

    @ManyToOne(() => FunctionalPosition)
    @JoinColumn({ name: 'position_id' })
    position: FunctionalPosition;

    @Column({ type: 'uuid' })
    position_id: string;

    @Column({ type: 'timestamp' })
    start_date: Date;

    @Column({ type: 'timestamp', nullable: true })
    end_date: Date | null;

    @Column({ type: 'boolean', default: false })
    is_unit_head: boolean;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;
}
