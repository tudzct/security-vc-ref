import { Injectable } from '@nestjs/common';
import type { HelpTopicId } from './dto/faq-query.dto';

export interface HelpTopic {
  readonly id: HelpTopicId;
  readonly name: string;
}

interface HelpLink {
  readonly label: string;
  readonly href: string;
}

export interface FaqAnswer {
  readonly id: string;
  readonly topic: HelpTopicId;
  readonly question: string;
  readonly paragraphs: readonly string[];
  readonly bullets: readonly string[];
  readonly links: readonly HelpLink[];
}

export interface PopularQuestion {
  readonly id: string;
  readonly question: string;
}

const topics: readonly HelpTopic[] = [
  { id: 'orders', name: 'Orders' },
  { id: 'account', name: 'Account' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'delivery', name: 'Shipping and billing' },
  { id: 'payments', name: 'Payments' },
];

const answers: readonly FaqAnswer[] = [
  {
    id: 'getting-order-number',
    topic: 'orders',
    question: 'Where can I find my order number?',
    paragraphs: ['Your order number is displayed after checkout. Signed-in purchases also appear in account order history.'],
    bullets: [],
    links: [{ label: 'Track an order', href: '/track-order' }],
  },
  {
    id: 'track-an-order',
    topic: 'orders',
    question: 'How can I track an order?',
    paragraphs: ['Use the order number and billing email from checkout on the Track Order page. Signed-in customers can also open an order from account history.'],
    bullets: ['Tracking shows the latest implemented fulfillment activity.', 'A missing order returns a safe not-found message.'],
    links: [{ label: 'Open Track Order', href: '/track-order' }],
  },
  {
    id: 'reset-password',
    topic: 'account',
    question: 'How do I reset my password?',
    paragraphs: ['Open the password recovery page and submit the email address associated with your account.'],
    bullets: ['Recovery responses do not reveal whether an account exists.', 'Use only the newest valid reset link.'],
    links: [{ label: 'Reset password', href: '/forgot-password' }],
  },
  {
    id: 'manage-account',
    topic: 'account',
    question: 'Where can I manage my account details?',
    paragraphs: ['Signed-in customers can update supported profile and address details from account settings.'],
    bullets: [],
    links: [{ label: 'Open account settings', href: '/account/settings' }],
  },
  {
    id: 'shopping-cart',
    topic: 'shopping',
    question: 'How does the shopping cart work?',
    paragraphs: ['Add available product variants to the cart, review quantities, and continue to checkout when the cart is ready.'],
    bullets: ['Cart totals are recalculated by the application.', 'Unavailable items must be corrected before checkout.'],
    links: [{ label: 'Open shopping cart', href: '/cart' }],
  },
  {
    id: 'wishlist-and-compare',
    topic: 'shopping',
    question: 'Where are my wishlist and comparison items?',
    paragraphs: ['Use the Wishlist and Compare pages to review items saved in this browser or account context.'],
    bullets: [],
    links: [{ label: 'Open wishlist', href: '/wishlist' }, { label: 'Compare products', href: '/compare' }],
  },
  {
    id: 'delivery-status',
    topic: 'delivery',
    question: 'Where can I see delivery progress?',
    paragraphs: ['The Track Order flow shows the latest delivery events available for an implemented order.'],
    bullets: ['Displayed dates follow the time-zone label shown on the tracking page.'],
    links: [{ label: 'View delivery progress', href: '/track-order' }],
  },
  {
    id: 'payment-options',
    topic: 'payments',
    question: 'Which payment option is available?',
    paragraphs: ['The experimental checkout supports only the payment option visibly enabled on the checkout page. Disabled options are not available.'],
    bullets: ['Never send payment-card details through help search.'],
    links: [{ label: 'Review checkout', href: '/checkout' }],
  },
];

const popularQuestionIds = ['getting-order-number', 'track-an-order', 'reset-password', 'shopping-cart', 'delivery-status', 'payment-options'] as const;

@Injectable()
export class HelpService {
  getTopics(): { readonly message: string; readonly data: { readonly topics: readonly HelpTopic[]; readonly popularQuestions: readonly PopularQuestion[] } } {
    const popularQuestions = popularQuestionIds.map((id) => {
      const answer = answers.find((item) => item.id === id);
      if (!answer) throw new Error('Curated popular question is not published.');
      return { id: answer.id, question: answer.question };
    });
    return { message: 'Help topics retrieved.', data: { topics, popularQuestions } };
  }

  getFaqs(query: { readonly q?: string; readonly topic?: HelpTopicId }): { readonly message: string; readonly data: { readonly items: readonly FaqAnswer[] } } {
    const needle = query.q?.toLocaleLowerCase('en-US');
    const items = answers.filter((answer) => {
      if (query.topic && answer.topic !== query.topic) return false;
      if (!needle) return true;
      const searchable = [answer.question, ...answer.paragraphs, ...answer.bullets].join('\n').toLocaleLowerCase('en-US');
      return searchable.includes(needle);
    });
    return { message: 'FAQs retrieved.', data: { items } };
  }
}
