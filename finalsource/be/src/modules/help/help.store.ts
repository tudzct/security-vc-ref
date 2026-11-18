import { Injectable } from '@nestjs/common';
import { faqItems, helpTopics, popularQuestionIds } from './help.fixture';

@Injectable()
export class HelpStore {
  read() {
    return { topics: helpTopics, faqs: faqItems, popularQuestionIds };
  }
}
