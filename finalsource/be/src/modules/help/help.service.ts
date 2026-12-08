import { BadRequestException, Injectable } from '@nestjs/common';

export interface HelpTopic { id: string; name: string }
export interface HelpLink { label: string; href: string }
export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  paragraphs: string[];
  bullets: string[];
  links: HelpLink[];
}

const topics: HelpTopic[] = [
  { id: 'orders', name: 'Orders' },
  { id: 'account', name: 'Account' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'delivery', name: 'Shipping and billing' },
  { id: 'payments', name: 'Payments' },
];

const items: FaqItem[] = [
  { id: 'getting-order-number', topic: 'orders', question: 'Where can I find my order number?', paragraphs: ['Your order number is displayed after checkout. Signed-in purchases also appear in account order history.'], bullets: ['Use the order details link in your confirmation screen.'], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'track-order-status', topic: 'orders', question: 'How can I track my order?', paragraphs: ['Open Track Order and enter the order details requested on the page. The result shows the latest available order status.'], bullets: [], links: [{ label: 'Track an order', href: '/track-order' }] },
  { id: 'reset-password', topic: 'account', question: 'How do I reset my password?', paragraphs: ['Use the password recovery page to request a reset link for your account email.'], bullets: ['The reset link is valid only for the recovery flow it was issued for.'], links: [{ label: 'Reset your password', href: '/forgot-password' }] },
  { id: 'update-account', topic: 'account', question: 'Where can I update my account details?', paragraphs: ['Signed-in customers can review supported profile details from Account Settings.'], bullets: [], links: [{ label: 'Open account settings', href: '/account/settings' }] },
  { id: 'shopping-cart', topic: 'shopping', question: 'How do I manage items in my shopping cart?', paragraphs: ['Open your shopping cart to review items, adjust quantities, or continue to checkout.'], bullets: [], links: [{ label: 'Open shopping cart', href: '/cart' }] },
  { id: 'wishlist-and-compare', topic: 'shopping', question: 'Where are my wishlist and compare items?', paragraphs: ['Wishlist saves products for later and Compare keeps selected product configurations together.'], bullets: [], links: [{ label: 'Open wishlist', href: '/wishlist' }, { label: 'Open compare', href: '/compare' }] },
  { id: 'shipping-billing', topic: 'delivery', question: 'What should I know about shipping and billing?', paragraphs: ['Shipping and billing details are shown during checkout for the order you are placing.'], bullets: ['Review the checkout summary before placing an order.'], links: [{ label: 'Go to checkout', href: '/checkout' }] },
  { id: 'payment-options', topic: 'payments', question: 'Which payment option can I use?', paragraphs: ['Available payment options are shown in the checkout flow when you place an order.'], bullets: [], links: [{ label: 'Review checkout', href: '/checkout' }] },
];

@Injectable()
export class HelpService {
  getTopics(): { topics: HelpTopic[]; popularQuestions: Array<{ id: string; question: string }> } {
    const popularIds = ['getting-order-number', 'track-order-status', 'reset-password', 'shopping-cart', 'shipping-billing'];
    const byId = new Map(items.map((item) => [item.id, item]));
    return { topics, popularQuestions: popularIds.flatMap((id) => { const item = byId.get(id); return item ? [{ id: item.id, question: item.question }] : []; }) };
  }

  getFaqs(query: Record<string, unknown>): { items: FaqItem[] } {
    const keys = Object.keys(query);
    if (keys.some((key) => key !== 'q' && key !== 'topic') || new Set(keys).size !== keys.length) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const qValue = query.q;
    const topicValue = query.topic;
    if (Array.isArray(qValue) || Array.isArray(topicValue) || (qValue !== undefined && typeof qValue !== 'string') || (topicValue !== undefined && typeof topicValue !== 'string')) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const q = typeof qValue === 'string' ? qValue.trim() : '';
    const topic = typeof topicValue === 'string' ? topicValue : undefined;
    if (Array.from(q).length > 100 || (topic !== undefined && !topics.some((item) => item.id === topic))) {
      throw new BadRequestException('Please correct the highlighted fields.');
    }
    const needle = q.toLocaleLowerCase();
    return { items: items.filter((item) => {
      if (topic && item.topic !== topic) return false;
      if (!needle) return true;
      return [item.question, ...item.paragraphs, ...item.bullets].some((text) => text.toLocaleLowerCase().includes(needle));
    }) };
  }
}
