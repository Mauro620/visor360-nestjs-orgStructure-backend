// Force update
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { AdministrativeUnit } from './administrative-unit.entity';

/**
 * UnitValidity - Tabla histórica de validez de nombres de unidades
 * 
 *  CRÍTICO: Esta tabla implementa el patrón de historicidad temporal.
 * - NUNCA se hacen UPDATEs al nombre de una unidad
 * - Cada cambio de nombre crea un NUEVO registro
 * - end_date = NULL indica la versión actualmente vigente
 * - Solo puede haber UN registro con end_date = NULL por unit_id
 * 
 * Para consultar el nombre actual: WHERE end_date IS NULL
 * Para consultar histórico: WHERE start_date <= :fecha AND (end_date IS NULL OR end_date >= :fecha)
 */
@Entity({ name: 'unit_validity', schema: 'orgstructure' })
@Index(['unit_id', 'start_date', 'end_date'])
@Index(['unit_id', 'end_date'])
// Índice parcial para velocidad: solo registros activos (end_date IS NULL)
// Se crea manualmente en la migración: CREATE INDEX idx_unit_validity_current ON unit_validity(unit_id) WHERE end_date IS NULL;
export class UnitValidity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => AdministrativeUnit, (unit) => unit.validities, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'unit_id' })
    unit: AdministrativeUnit;

    @Column({ type: 'uuid' })
    unit_id: string;

    @Column({ type: 'varchar', length: 200 })
    valid_name: string;

    @Column({ type: 'timestamp' })
    start_date: Date;

    @Column({ type: 'timestamp', nullable: true })
    end_date: Date | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    act_admin_source: string | null;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;
}
