export const helpTopicIds = ['orders', 'account', 'shopping', 'delivery', 'payments'] as const;

export type HelpTopicId = (typeof helpTopicIds)[number];

export interface HelpLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  topic: HelpTopicId;
  question: string;
  paragraphs: string[];
  bullets: string[];
  links: HelpLink[];
}

export interface HelpTopic {
  id: HelpTopicId;
  name: string;
}
