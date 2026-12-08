import { BadRequestException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DataSource } from 'typeorm';

type Row = Record<string, unknown>;
const stages = ['ORDER_PLACED', 'PACKAGING', 'ON_THE_ROAD', 'DELIVERED'] as const;
const invalid = (): never => { throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' }); };
const unavailable = (): never => { throw new ServiceUnavailableException({ code: 'TRACKING_UNAVAILABLE', message: 'Order tracking is temporarily unavailable. Please try again later.' }); };
const missing = (): never => { throw new NotFoundException({ code: 'ORDER_NOT_FOUND', message: 'No matching order is available. Check your order number and billing email in the browser used at checkout.' }); };
const isRecord = (v: unknown): v is Row => typeof v === 'object' && v !== null && !Array.isArray(v);
const parse = (v: unknown): unknown => {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v) as unknown; } catch { return unavailable(); }
};
const isDatabaseUnavailable = (error: unknown): boolean => {
  if (!isRecord(error)) return false;
  const driver = isRecord(error.driverError) ? error.driverError : error;
  return typeof driver.code === 'string' && ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EPIPE', 'ENOTFOUND', 'EAI_AGAIN', 'PROTOCOL_CONNECTION_LOST', 'ER_CON_COUNT_ERROR', 'ER_SERVER_SHUTDOWN'].includes(driver.code);
};
const utc = (v: unknown): string => { const d = v instanceof Date ? v : new Date(String(v).replace(' ', 'T') + (String(v).includes('Z') ? '' : 'Z')); if (!Number.isFinite(d.getTime())) return unavailable(); return d.toISOString(); };

@Injectable()
export class TrackingService {
  constructor(private readonly data: DataSource) {}
  async lookup(token: string, input: unknown) {
    if (!isRecord(input) || Object.keys(input).length !== 2 || typeof input.orderNumber !== 'string' || typeof input.billingEmail !== 'string') return invalid();
    const orderNumber = input.orderNumber.trim(); const billingEmail = input.billingEmail.trim().toLowerCase();
    if ([...orderNumber].length < 1 || [...orderNumber].length > 100 || [...orderNumber].some((character) => { const code = character.codePointAt(0) ?? 0; return code <= 31 || (code >= 127 && code <= 159); }) || billingEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail)) return invalid();
    if (!/^[a-f0-9]{64}$/.test(token)) return missing();
    try {
      const digest = createHash('sha256').update(token).digest();
      return await this.data.transaction('REPEATABLE READ', async (m) => {
        const rows = await m.query<Row[]>('SELECT o.order_number,o.status,o.placed_at,o.items_snapshot,o.form_snapshot,o.total,o.currency,f.id AS fulfillment_id,f.fulfillment_status,f.expected_delivery_date,f.delivery_time_zone,f.delivered_at FROM checkout_orders o JOIN checkout_quotes q ON q.id=o.checkout_quote_id LEFT JOIN order_fulfillments f ON f.checkout_order_id=o.id WHERE o.order_number=? AND q.browser_token_hash=?', [orderNumber,digest]);
        const row = rows[0]; if (!row) return missing();
        const form = parse(row.form_snapshot); if (!isRecord(form) || !isRecord(form.contact) || typeof form.contact.email !== 'string') return unavailable();
        if (form.contact.email.trim().toLowerCase() !== billingEmail) return missing();
        if (typeof row.fulfillment_id !== 'string') return unavailable();
        const items = parse(row.items_snapshot); if (!Array.isArray(items) || !items.length) return unavailable();
        let itemCount = 0; for (const item of items as unknown[]) { if (!isRecord(item) || !Number.isSafeInteger(item.quantity) || Number(item.quantity) <= 0) return unavailable(); itemCount += Number(item.quantity); }
        if (!Number.isSafeInteger(itemCount)) return unavailable();
        const total = Number(row.total) * 100; if (!Number.isSafeInteger(Math.round(total)) || Math.abs(total-Math.round(total)) > 0.00001 || total < 0 || row.currency !== 'USD' || row.status !== 'PLACED') return unavailable();
        const placedAt = utc(row.placed_at); const events = await m.query<Row[]>('SELECT id,sequence,stage,occurred_at,message FROM order_fulfillment_events WHERE order_fulfillment_id=? ORDER BY sequence ASC',[row.fulfillment_id]); if (!events.length) return unavailable();
        let lastSeq = 0; let lastStage = 0; let lastTime = 0; let firstDelivered: string | null = null;
        const output = events.map((event) => {
          const seq = Number(event.sequence); const stage = stages.findIndex((v) => v === event.stage); const occurredAt = utc(event.occurred_at); const t = Date.parse(occurredAt);
          if (typeof event.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(event.id) || !Number.isSafeInteger(seq) || seq <= lastSeq || stage < 0 || (lastSeq === 0 ? seq !== 1 || stage !== 0 || occurredAt !== placedAt : stage < lastStage || stage > lastStage + 1 || t < lastTime) || typeof event.message !== 'string' || !event.message.trim() || [...event.message].length > 500) return unavailable();
          lastSeq = seq; lastStage = stage; lastTime = t; if (stage === 3 && firstDelivered === null) firstDelivered = occurredAt;
          return { id:event.id,sequence:seq,stage:stages[stage],occurredAt,message:event.message };
        });
        if (row.fulfillment_status !== stages[lastStage] || row.delivery_time_zone !== 'America/Los_Angeles') return unavailable();
        const deliveredAt = row.delivered_at === null ? null : utc(row.delivered_at); if (deliveredAt !== firstDelivered) return unavailable();
        const date = row.expected_delivery_date === null ? null : row.expected_delivery_date instanceof Date ? row.expected_delivery_date.toISOString().slice(0,10) : String(row.expected_delivery_date).slice(0,10);
        if (date !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + 'T00:00:00Z')) || new Date(date + 'T00:00:00Z').toISOString().slice(0,10) !== date)) return unavailable();
        return { orderNumber:row.order_number,orderStatus:'PLACED',placedAt,itemCount,currency:'USD',total:Math.round(total),fulfillmentStatus:row.fulfillment_status,expectedDeliveryDate:date,deliveryTimeZone:row.delivery_time_zone,deliveredAt,events:output.reverse() };
      });
    } catch (error) { if (error instanceof HttpException) throw error; if (isDatabaseUnavailable(error)) return unavailable(); throw error; }
  }
}
