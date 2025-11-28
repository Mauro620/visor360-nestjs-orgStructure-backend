import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum UserAdminStatus {
    ACTIVE = 'ACTIVE',
    ON_LEAVE = 'ON_LEAVE',
    TERMINATED = 'TERMINATED',
}

/**
 * UserReference - Referencia denormalizada de usuarios del servicio Auth
 * 
 * Esta tabla NO gestiona autenticación, solo almacena referencias
 * a usuarios que existen en el servicio Auth externo.
 * El user_id es el mismo UUID que en el servicio Auth.
 */
@Entity({ name: 'user_references', schema: 'orgstructure' })
export class UserReference {
    @PrimaryColumn({ type: 'uuid' })
    user_id: string;

    @Column({
        type: 'enum',
        enum: UserAdminStatus,
        default: UserAdminStatus.ACTIVE,
    })
    admin_status: UserAdminStatus;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}
