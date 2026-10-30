import { BadRequestException, Injectable, Logger, type PipeTransform } from '@nestjs/common';
import { safeMessage } from './session-data';
export const reactionCodes = ['LIKE', 'CLAP', 'HEART', 'CELEBRATE', 'HAND', 'SURPRISE'] as const;
export type ReactionCode = typeof reactionCodes[number];
@Injectable()
export class ReactionBodyPipe implements PipeTransform<unknown, ReactionCode> {
  private readonly logger = new Logger('ReactionSecurity');
  transform(value: unknown): ReactionCode {
    if (typeof value !== 'string' || !reactionCodes.some(code => code === value)) {
      this.logger.warn({ event: 'reaction_input_rejected', kind: 'enum' });
      throw new BadRequestException(safeMessage);
    }
    return value as ReactionCode;
  }
}
