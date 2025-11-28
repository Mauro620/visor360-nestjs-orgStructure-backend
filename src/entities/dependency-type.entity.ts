import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AdministrativeUnit } from './administrative-unit.entity';

/**
 * DependencyType - Catálogo de tipos de dependencia
 * 
 * Ejemplo: Secretaría, Subsecretaría, Dirección Técnica, Unidad
 */
@Entity({ name: 'dependency_types', schema: 'orgstructure' })
export class DependencyType {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @OneToMany(() => AdministrativeUnit, (unit) => unit.dependency_type)
    units: AdministrativeUnit[];

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}
