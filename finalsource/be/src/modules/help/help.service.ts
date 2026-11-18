import { HttpStatus, Injectable } from '@nestjs/common';
import { FaqQueryDto } from './dto/faq-query.dto';
import { HelpError } from './help-error';
import { HelpStore } from './help.store';

@Injectable()
export class HelpService {
  constructor(private readonly store: HelpStore) {}

  getTopics(query: Record<string, unknown>) {
    if (Object.keys(query).length > 0) this.invalid();
    const content = this.readContent();
    const faqById = new Map(content.faqs.map((item) => [item.id, item]));
    return {
      message: 'Help topics retrieved.',
      data: {
        topics: content.topics.map((topic) => ({ ...topic })),
        popularQuestions: content.popularQuestionIds.map((id) => faqById.get(id)).filter((item) => item !== undefined)
          .slice(0, 9).map((item) => ({ id: item.id, question: item.question })),
      },
    };
  }

  getFaqs(query: FaqQueryDto) {
    const phrase = query.q?.trim();
    if (phrase && Array.from(phrase).length > 100) this.invalid();
    const normalized = phrase?.toLocaleLowerCase('en-US');
    const content = this.readContent();
    const items = content.faqs.filter((item) => {
      if (query.topic && item.topic !== query.topic) return false;
      if (!normalized) return true;
      const searchable = [item.question, ...item.paragraphs, ...item.bullets].join('\n').toLocaleLowerCase('en-US');
      return searchable.includes(normalized);
    }).map((item) => ({ ...item, paragraphs: [...item.paragraphs], bullets: [...item.bullets], links: item.links.map((link) => ({ ...link })) }));
    return { message: 'FAQs retrieved.', data: { items } };
  }

  private readContent() {
    try {
      return this.store.read();
    } catch {
      throw new HelpError(HttpStatus.SERVICE_UNAVAILABLE, 'HELP_UNAVAILABLE', 'Help content is temporarily unavailable. Please try again later.');
    }
  }

  private invalid(): never {
    throw new HelpError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
  }
}
