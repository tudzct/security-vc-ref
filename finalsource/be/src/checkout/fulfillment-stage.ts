export const FULFILLMENT_STAGES = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'] as const;

export type FulfillmentStage = (typeof FULFILLMENT_STAGES)[number];
