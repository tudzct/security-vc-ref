import { FaqItem, HelpTopic } from './help.types';

export const helpTopics: readonly HelpTopic[] = [
  { id: 'orders', name: 'Orders' },
  { id: 'account', name: 'Account' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'delivery', name: 'Shipping and billing' },
  { id: 'payments', name: 'Payments' },
];

export const faqItems: readonly FaqItem[] = [
  {
    id: 'getting-order-number', topic: 'orders', question: 'Where can I find my order number?',
    paragraphs: ['Open Order History in your account and select an order to view its order number and details.'], bullets: [],
    links: [{ label: 'View order history', href: '/account/orders' }],
  },
  {
    id: 'track-an-order', topic: 'orders', question: 'How do I track an order?',
    paragraphs: ['Use the tracking page with the order details requested there.'], bullets: [],
    links: [{ label: 'Track an order', href: '/track-order' }],
  },
  {
    id: 'review-order-details', topic: 'orders', question: 'How can I review the items in an order?',
    paragraphs: ['Your order history lists completed and current orders. Open an order to review its available details.'], bullets: [],
    links: [{ label: 'Open order history', href: '/account/orders' }],
  },
  {
    id: 'sign-in-to-account', topic: 'account', question: 'How do I sign in to my account?',
    paragraphs: ['Enter your registered account credentials on the sign-in page.'], bullets: [],
    links: [{ label: 'Go to sign in', href: '/sign-in' }],
  },
  {
    id: 'reset-password', topic: 'account', question: 'What should I do if I forgot my password?',
    paragraphs: ['Start the password reset flow and follow the on-screen instructions.'], bullets: [],
    links: [{ label: 'Reset password', href: '/forgot-password' }],
  },
  {
    id: 'update-account-settings', topic: 'account', question: 'Where can I update my account settings?',
    paragraphs: ['Account Settings lets a signed-in user review and update the profile information supported by this store.'], bullets: [],
    links: [{ label: 'Open account settings', href: '/account/settings' }],
  },
  {
    id: 'find-products', topic: 'shopping', question: 'How can I find a product?',
    paragraphs: ['Browse the shop or use product search and the available filters to narrow the catalog.'],
    bullets: ['Search by a product phrase.', 'Use the category, brand, tag, price, rating, and sorting controls that are available.'],
    links: [{ label: 'Browse products', href: '/shop' }],
  },
  {
    id: 'use-wishlist', topic: 'shopping', question: 'How does the wishlist work?',
    paragraphs: ['The wishlist keeps products you want to revisit in one place.'], bullets: [],
    links: [{ label: 'Open wishlist', href: '/wishlist' }],
  },
  {
    id: 'compare-products', topic: 'shopping', question: 'How can I compare products?',
    paragraphs: ['Add supported products to the comparison view to review their available details side by side.'], bullets: [],
    links: [{ label: 'Open comparison', href: '/compare' }],
  },
  {
    id: 'review-shopping-cart', topic: 'shopping', question: 'Where can I review my shopping cart?',
    paragraphs: ['Open the cart to review its current items, quantities, and available totals before checkout.'], bullets: [],
    links: [{ label: 'Open shopping cart', href: '/cart' }],
  },
  {
    id: 'shipping-address', topic: 'delivery', question: 'Where do I provide a shipping address?',
    paragraphs: ['The checkout page collects the delivery and billing details supported for your order.'], bullets: [],
    links: [{ label: 'Go to checkout', href: '/checkout' }],
  },
  {
    id: 'delivery-status', topic: 'delivery', question: 'Where can I check delivery status?',
    paragraphs: ['Use Track Order to check the latest delivery information available for an order.'], bullets: [],
    links: [{ label: 'Track an order', href: '/track-order' }],
  },
  {
    id: 'payment-options', topic: 'payments', question: 'Which payment options are shown at checkout?',
    paragraphs: ['Checkout displays only the payment options currently supported by this store. Review the available choice before placing an order.'], bullets: [],
    links: [{ label: 'Review checkout', href: '/checkout' }],
  },
  {
    id: 'review-order-total', topic: 'payments', question: 'Where can I review the order total?',
    paragraphs: ['The cart and checkout pages show the available price summary before you place an order.'], bullets: [],
    links: [{ label: 'Review shopping cart', href: '/cart' }],
  },
];

export const popularQuestionIds = [
  'getting-order-number', 'track-an-order', 'reset-password', 'find-products',
  'use-wishlist', 'shipping-address', 'payment-options',
] as const;
