import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * FunctionalPosition - Catálogo de cargos funcionales
 * 
 * Ejemplo: "Coordinador", "Profesional Universitario", "Técnico Administrativo"
 */
@Entity({ name: 'functional_positions', schema: 'orgstructure' })
export class FunctionalPosition {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'int' })
    level: number;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}
