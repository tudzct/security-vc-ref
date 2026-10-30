import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { VirtualBackgrounds } from './session.entities';
import { safeMessage, str, uuidPattern } from './session-data';

@Injectable()
export class BackgroundsService {
  private readonly logger = new Logger('BackgroundCatalog');
  private active = 0;
  constructor(private readonly database: DataSource) {}
  async list(): Promise<{ items: { backgroundId: string; name: string; assetReference: string }[] }> {
    if (this.active >= 20) { this.logger.warn({ event: 'background_catalog_rejected', kind: 'capacity' }); throw new ServiceUnavailableException(safeMessage); }
    this.active++;
    try {
      const rows = await this.database.getRepository(VirtualBackgrounds).createQueryBuilder('b')
        .select(['b.id', 'b.name', 'b.assetReference']).where('b.active = :active', { active: true }).getMany();
      const ids = new Set<string>();
      const items = rows.map(row => {
        const backgroundId = str(row, 'id'), name = str(row, 'name'), assetReference = str(row, 'assetReference');
        if (!uuidPattern.test(backgroundId) || ids.has(backgroundId) || !name.trim() || !assetReference.trim()) throw new Error('Invalid catalog');
        ids.add(backgroundId); return { backgroundId, name, assetReference };
      });
      return { items };
    } catch {
      this.logger.warn({ event: 'background_catalog_rejected', kind: 'infrastructure' });
      throw new ServiceUnavailableException(safeMessage);
    } finally { this.active--; }
  }
}
