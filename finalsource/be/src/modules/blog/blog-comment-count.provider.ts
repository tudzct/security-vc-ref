import { Injectable } from '@nestjs/common';

/**
 * UC-021 owns comment storage and visibility. UC-020 has no comment persistence
 * dependency of its own; until that module is integrated, the synthetic UC-020
 * fixture contains no comments, so the current public count is zero.
 */
@Injectable()
export class BlogCommentCountProvider {
  countsFor(articleIds: readonly string[]): Promise<ReadonlyMap<string, number>> {
    return Promise.resolve(new Map(articleIds.map((articleId) => [articleId, 0])));
  }
}
