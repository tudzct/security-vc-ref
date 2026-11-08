import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from 'typeorm';
import { RateLimitEventEntity } from './rate-limit-event.entity';

@Entity({ name: 'rate_limit_scopes' })
@Unique('uq_rate_limit_scopes_type_key_group', ['scopeType', 'scopeKeyDigest', 'endpointGroup'])
export class RateLimitScopeEntity {
  @PrimaryGeneratedColumn({ name: 'id', type: 'bigint', unsigned: true })
  id!: string;

  @Column({ name: 'scope_type', type: 'varchar', length: 24 })
  scopeType!: string;

  @Column({ name: 'scope_key_digest', type: 'binary', length: 32 })
  scopeKeyDigest!: Buffer;

  @Column({ name: 'endpoint_group', type: 'varchar', length: 24 })
  endpointGroup!: string;

  @OneToMany(() => RateLimitEventEntity, (event) => event.scope)
  events!: RateLimitEventEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 3 })
  updatedAt!: Date;
}
