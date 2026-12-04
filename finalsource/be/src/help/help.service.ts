import { Injectable } from '@nestjs/common';
import type { FaqQueryDto } from './dto/faq-query.dto';

export interface HelpTopic { id: string; name: string }
export interface PopularHelpQuestion { id: string; question: string }
export interface HelpLink { label: string; href: string }
export interface HelpFaq { id: string; topic: string; question: string; paragraphs: string[]; bullets: string[]; links: HelpLink[] }

const TOPICS: HelpTopic[] = [
  { id: 'orders', name: 'Orders' },
  { id: 'account', name: 'Account' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'delivery', name: 'Shipping and billing' },
  { id: 'payments', name: 'Payments' },
];

const FAQS: HelpFaq[] = [
  { id: 'getting-order-number', topic: 'orders', question: 'Where can I find my order number?', paragraphs: ['Your order number is displayed after checkout. Signed-in purchases also appear in account order history.'], bullets: [], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'track-an-order', topic: 'orders', question: 'How can I track an order?', paragraphs: ['Use Track Order to look up the fulfillment progress available for your order.'], bullets: [], links: [{ label: 'Track Order', href: '/track-order' }] },
  { id: 'view-order-history', topic: 'account', question: 'Where can I find my order history?', paragraphs: ['Signed-in purchases appear in your account order history.'], bullets: [], links: [{ label: 'Sign in', href: '/sign-in' }] },
  { id: 'reset-password', topic: 'account', question: 'How do I reset my password?', paragraphs: ['Use the account recovery flow to request a password reset.'], bullets: [], links: [{ label: 'Reset Password', href: '/forgot-password' }] },
  { id: 'view-wishlist', topic: 'shopping', question: 'Where can I find saved products?', paragraphs: ['Products saved to your wishlist are available from the Wishlist page.'], bullets: [], links: [{ label: 'Wishlist', href: '/wishlist' }] },
  { id: 'compare-products', topic: 'shopping', question: 'How can I compare products?', paragraphs: ['Use Compare to review products you added to the comparison list.'], bullets: [], links: [{ label: 'Compare products', href: '/compare' }] },
  { id: 'delivery-details', topic: 'delivery', question: 'Where can I find delivery details?', paragraphs: ['Available delivery progress is shown in order tracking and order details.'], bullets: [], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'payment-options', topic: 'payments', question: 'Where do I see payment options?', paragraphs: ['Review the option presented in the checkout flow. This help content does not promise a payment method that is not shown there.'], bullets: [], links: [{ label: 'Shopping Cart', href: '/cart' }] },
];

const POPULAR: PopularHelpQuestion[] = [
  { id: 'getting-order-number', question: 'Where can I find my order number?' },
  { id: 'track-an-order', question: 'How can I track an order?' },
  { id: 'reset-password', question: 'How do I reset my password?' },
];

@Injectable()
export class HelpService {
  getTopics(): { topics: HelpTopic[]; popularQuestions: PopularHelpQuestion[] } { return { topics: TOPICS, popularQuestions: POPULAR }; }

  getFaqs(query: FaqQueryDto): { items: HelpFaq[] } {
    const q = query.q?.trim() ?? '';
    if (Array.from(q).length > 100) throw new RangeError('FAQ search length is out of range');
    const normalized = q.toLocaleLowerCase('en-US');
    const items = FAQS.filter((item) => {
      if (query.topic && item.topic !== query.topic) return false;
      if (!normalized) return true;
      return [item.question, ...item.paragraphs, ...item.bullets].join('\n').toLocaleLowerCase('en-US').includes(normalized);
    }).map((item) => ({ ...item, paragraphs: [...item.paragraphs], bullets: [...item.bullets], links: item.links.map((link) => ({ ...link })) }));
    return { items };
  }
}
