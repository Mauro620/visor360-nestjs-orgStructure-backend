import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * FunctionalRole - Catálogo de roles de negocio
 * 
 * Ejemplo: "Jefe de Área", "Supervisor", "Líder de Proyecto"
 */
@Entity({ name: 'functional_roles', schema: 'orgstructure' })
export class FunctionalRole {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}
