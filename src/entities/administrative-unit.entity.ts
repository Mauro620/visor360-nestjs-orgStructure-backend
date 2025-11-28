import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
} from 'typeorm';
import { UnitValidity } from './unit-validity.entity';
import { UserPositionAssignment } from './user-position-assignment.entity';
import { DependencyType } from './dependency-type.entity';

export enum UnitStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    ARCHIVED = 'ARCHIVED',
}

/**
 * AdministrativeUnit - Tabla maestra de unidades administrativas
 * 
 * Representa la estructura jerárquica de la organización mediante un árbol.
 * El nombre actual está denormalizado en `current_name` para queries rápidas,
 * pero la verdad histórica reside en la tabla UnitValidity.
 */
@Entity({ name: 'administrative_units', schema: 'orgstructure' })
@Index(['parent_unit_id'])
@Index(['code'], { unique: true })
export class AdministrativeUnit {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 50, unique: true })
    code: string;

    @Column({ type: 'varchar', length: 200 })
    current_name: string;

    @ManyToOne(() => AdministrativeUnit, (unit) => unit.children, { nullable: true })
    @JoinColumn({ name: 'parent_unit_id' })
    parent: AdministrativeUnit;

    @Column({ type: 'uuid', nullable: true })
    parent_unit_id: string | null;

    @OneToMany(() => AdministrativeUnit, (unit) => unit.parent)
    children: AdministrativeUnit[];

    @ManyToOne(() => DependencyType, (type) => type.units, { nullable: true })
    @JoinColumn({ name: 'dependency_type_id' })
    dependency_type: DependencyType;

    @Column({ type: 'int', nullable: true })
    dependency_type_id: number | null;

    @Column({
        type: 'enum',
        enum: UnitStatus,
        default: UnitStatus.ACTIVE,
    })
    status: UnitStatus;

    @OneToMany(() => UnitValidity, (validity) => validity.unit)
    validities: UnitValidity[];

    @OneToMany(() => UserPositionAssignment, (assignment) => assignment.unit)
    assignments: UserPositionAssignment[];

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}
