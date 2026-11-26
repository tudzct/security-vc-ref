import { Injectable } from '@nestjs/common';

@Injectable()
export class BlogCommentCountReader {
  read(articleIds: readonly string[]): Promise<ReadonlyMap<string, number>> {
    return Promise.resolve(new Map(articleIds.map((id) => [id, 0])));
  }
}
