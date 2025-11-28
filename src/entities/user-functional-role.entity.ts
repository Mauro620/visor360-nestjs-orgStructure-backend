import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { FunctionalRole } from './functional-role.entity';
import { UserReference } from './user-reference.entity';

/**
 * UserFunctionalRole - Asignación de roles funcionales a usuarios
 * 
 * Tabla intermedia para relación Many-to-Many entre Users y FunctionalRoles.
 * Permite asignar roles transversales como "Archivista", "Radicador", etc.
 */
@Entity({ name: 'user_functional_roles', schema: 'orgstructure' })
@Index(['user_id', 'role_id'], { unique: true })
export class UserFunctionalRole {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    user_id: string;

    @Column({ type: 'uuid' })
    role_id: string;

    @ManyToOne(() => UserReference)
    @JoinColumn({ name: 'user_id' })
    user: UserReference;

    @ManyToOne(() => FunctionalRole)
    @JoinColumn({ name: 'role_id' })
    role: FunctionalRole;

    @CreateDateColumn({ type: 'timestamp' })
    assigned_at: Date;
}
