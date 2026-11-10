import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { BrowserCartEntity } from '../cart/entities/browser-cart.entity';
import { BrowserCartItemEntity } from '../cart/entities/browser-cart-item.entity';
import { ProductVariantEntity } from '../catalog/entities/product-variant.entity';
import { checkoutError, CheckoutHttpException } from './checkout-error';
import { CreateQuoteDto } from './dto/checkout.dto';
import { CheckoutQuoteEntity } from './entities/checkout-quote.entity';
import { CheckoutQuoteItemEntity } from './entities/checkout-quote-item.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { OrderFulfillmentEventEntity } from '../tracking/entities/order-fulfillment-event.entity';
import { SessionAuthService } from '../auth/session-auth.service';

const SHIPPING = 500;
const POLICY = 'UC007-V1';
const fifteenMinutes = 15 * 60 * 1000;

@Injectable()
export class CheckoutService {
  private readonly browserContextLifetimeMs: number;
  constructor(@InjectDataSource() private readonly db: DataSource, config: ConfigService, private readonly sessions: SessionAuthService) {
    this.browserContextLifetimeMs = config.getOrThrow<number>('app.browserContextLifetimeSeconds') * 1000;
  }

  options() { return { message: 'Checkout options retrieved.', data: { addressHierarchy: [{ countryCode: 'US', name: 'United States', regions: [{ regionCode: 'CA', name: 'California', cities: [{ cityCode: 'SAN_FRANCISCO', name: 'San Francisco' }, { cityCode: 'LOS_ANGELES', name: 'Los Angeles' }] }] }], paymentMethods: [{ code: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', enabled: true }, { code: 'VENMO', label: 'Venmo', enabled: false }, { code: 'PAYPAL', label: 'Paypal', enabled: false }, { code: 'AMAZON_PAY', label: 'Amazon Pay', enabled: false }, { code: 'CARD', label: 'Credit or Debit Card', enabled: false }], pricing: { currency: 'USD', shipping: SHIPPING, discount: 0, tax: 0 } } }; }

  async createQuote(browserHash: string, accountId: string | null, input: CreateQuoteDto) {
    this.validateBusinessInput(input);
    try {
      const quote = await this.db.transaction('READ COMMITTED', async (manager) => {
        const cart = await this.findCart(manager, browserHash, true);
        if (!cart || cart.expiresAt.getTime() <= Date.now()) throw checkoutError.cartEmpty();
        if (Number(cart.revision) !== input.expectedCartRevision) throw checkoutError.cartChanged();
        const cartItems = await manager.find(BrowserCartItemEntity, { where: { cartId: cart.id }, order: { position: 'ASC' } });
        if (cartItems.length === 0) throw checkoutError.cartEmpty();
        const variants = await manager.find(ProductVariantEntity, { where: { id: In(cartItems.map((i) => i.variantId)) }, relations: { product: { category: true } } });
        const byId = new Map(variants.map((v) => [v.id, v]));
        let subtotal = 0;
        for (const item of cartItems) {
          const variant = byId.get(item.variantId);
          if (!variant || variant.publicationStatus !== 'PUBLISHED' || variant.product.publicationStatus !== 'PUBLISHED') throw checkoutError.cartChanged();
          if (variant.availability !== 'IN_STOCK' || item.quantity > variant.maxQuantity) throw checkoutError.quantity();
          subtotal += Number(variant.priceCents) * item.quantity;
        }
        if (!Number.isSafeInteger(subtotal)) throw checkoutError.unavailable();
        const now = new Date();
        const entity = manager.create(CheckoutQuoteEntity, { id: randomUUID(), browserContextHash: browserHash, cartId: cart.id, accountId, cartRevision: cart.revision, status: 'READY', contact: { email: input.contact.email, phone: input.contact.phone }, billingAddress: { ...input.billingAddress }, shippingAddress: { ...(input.shipToDifferentAddress ? input.shippingAddress! : input.billingAddress) }, orderNotes: input.orderNotes ?? null, paymentMethod: 'CASH_ON_DELIVERY', currency: 'USD', subtotalCents: String(subtotal), shippingCents: String(SHIPPING), discountCents: '0', taxCents: '0', totalCents: String(subtotal + SHIPPING), pricingPolicyVersion: POLICY, expiresAt: new Date(now.getTime() + fifteenMinutes), retainUntil: new Date(now.getTime() + this.browserContextLifetimeMs) });
        await manager.save(entity);
        await manager.insert(CheckoutQuoteItemEntity, cartItems.map((item) => { const v = byId.get(item.variantId)!; const unit = Number(v.priceCents); return { id: randomUUID(), quoteId: entity.id, variantId: v.id, productId: v.productId, slug: v.product.slug, name: v.product.name, categoryName: v.product.category?.name ?? null, options: { color: v.color, size: v.size, memory: v.memory, storage: v.storage }, imageUrl: item.lastKnownImageUrl, quantity: item.quantity, position: item.position, unitPriceCents: String(unit), lineTotalCents: String(unit * item.quantity) }; }));
        return entity;
      });
      return { message: 'Checkout quote created.', data: await this.payload(quote.id, browserHash) };
    } catch (error: unknown) { this.rethrow(error); }
  }

  async readQuote(quoteId: string, browserHash: string) { return { message: 'Checkout retrieved.', data: await this.payload(quoteId, browserHash) }; }

  async placeOrder(quoteId: string, browserHash: string, sessionToken: string | null): Promise<{ repeated: boolean; result: { message: string; data: unknown } }> {
    try {
      const repeated = await this.db.transaction('SERIALIZABLE', async (manager) => {
        const quote = await this.findQuote(manager, quoteId, browserHash, true);
        if (!quote) throw checkoutError.notFound();
        const existing = await manager.findOne(OrderEntity, { where: { quoteId } });
        if (existing) return true;
        const currentAccountId = quote.accountId === null
          ? await this.sessions.resolveOptionalCustomerId(sessionToken)
          : await this.sessions.resolveCustomerId(sessionToken);
        if (currentAccountId !== quote.accountId) throw checkoutError.accountChanged();
        if (quote.expiresAt.getTime() <= Date.now()) throw checkoutError.expired();
        if (!quote.cartId) throw checkoutError.cartChanged();
        const cart = await manager.findOne(BrowserCartEntity, { where: { id: quote.cartId }, lock: { mode: 'pessimistic_write' } });
        if (!cart || cart.revision !== quote.cartRevision) throw checkoutError.cartChanged();
        const quoteItems = await manager.find(CheckoutQuoteItemEntity, { where: { quoteId }, order: { position: 'ASC' } });
        const cartItems = await manager.find(BrowserCartItemEntity, { where: { cartId: cart.id }, order: { position: 'ASC' } });
        if (quoteItems.length === 0 || cartItems.length !== quoteItems.length || quoteItems.some((q, i) => cartItems[i]?.variantId !== q.variantId || cartItems[i]?.quantity !== q.quantity)) throw checkoutError.cartChanged();
        const variants = await manager.getRepository(ProductVariantEntity).createQueryBuilder('variant').setLock('pessimistic_write').where('variant.id IN (:...ids)', { ids: quoteItems.map((i) => i.variantId) }).getMany();
        const byId = new Map(variants.map((v) => [v.id, v]));
        for (const item of quoteItems) { const v = byId.get(item.variantId); if (!v || v.availability !== 'IN_STOCK' || v.maxQuantity < item.quantity) throw checkoutError.quantity(); if (v.priceCents !== item.unitPriceCents) throw checkoutError.changed(); }
        if (quote.pricingPolicyVersion !== POLICY || Number(quote.shippingCents) !== SHIPPING) throw checkoutError.changed();
        const placedAt = new Date();
        const order = manager.create(OrderEntity, { id: randomUUID(), orderNumber: `CL-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`, quoteId, accountId: quote.accountId, sourceCartId: cart.id, sourceCartRevision: cart.revision, status: 'PLACED', paymentMethod: 'CASH_ON_DELIVERY', paymentStatus: 'UNPAID', currency: 'USD', subtotalCents: quote.subtotalCents, discountCents: quote.discountCents, shippingCents: quote.shippingCents, taxCents: quote.taxCents, totalCents: quote.totalCents, contact: quote.contact, billingAddress: quote.billingAddress, deliveryAddress: quote.shippingAddress, orderNotes: quote.orderNotes, fulfillmentStatus: 'ORDER_PLACED', expectedDeliveryDate: null, deliveryTimeZone: 'America/Los_Angeles', deliveredAt: null, placedAt });
        await manager.save(order);
        await manager.insert(OrderFulfillmentEventEntity, { id: randomUUID(), orderId: order.id, sequence: 1, stage: 'ORDER_PLACED', occurredAt: placedAt, message: 'Your order has been placed.' });
        await manager.insert(OrderItemEntity, quoteItems.map((i) => ({ id: randomUUID(), orderId: order.id, variantId: i.variantId, productId: i.productId, name: i.name, categoryName: i.categoryName, options: i.options, imageUrl: i.imageUrl, quantity: i.quantity, position: i.position, unitPriceCents: i.unitPriceCents, lineTotalCents: i.lineTotalCents })));
        for (const item of quoteItems) { const v = byId.get(item.variantId)!; v.maxQuantity -= item.quantity; if (v.maxQuantity === 0) v.availability = 'OUT_OF_STOCK'; await manager.save(v); }
        await manager.delete(BrowserCartItemEntity, { cartId: cart.id });
        cart.revision = String(Number(cart.revision) + 1); cart.expiresAt = new Date(Date.now() + this.browserContextLifetimeMs); await manager.save(cart);
        quote.status = 'PLACED'; await manager.save(quote);
        return false;
      });
      return { repeated, result: { message: 'Order placed successfully.', data: await this.payload(quoteId, browserHash) } };
    } catch (error: unknown) { this.rethrow(error); }
  }

  private validateBusinessInput(input: CreateQuoteDto): void {
    if (input.paymentMethod !== 'CASH_ON_DELIVERY') throw checkoutError.payment();
    if (input.shipToDifferentAddress ? !input.shippingAddress : input.shippingAddress !== null) throw checkoutError.validation({ shippingAddress: ['Shipping address does not match the selected option.'] });
    for (const [path, address] of [['billingAddress', input.billingAddress], ['shippingAddress', input.shippingAddress]] as const) if (address && !(address.countryCode === 'US' && address.regionCode === 'CA' && ['SAN_FRANCISCO', 'LOS_ANGELES'].includes(address.cityCode))) throw checkoutError.delivery();
  }
  private findCart(manager: EntityManager, hash: string, lock: boolean) { const q = manager.getRepository(BrowserCartEntity).createQueryBuilder('cart').addSelect('cart.lookupTokenHash').where('cart.lookupTokenHash = :hash', { hash }); if (lock) q.setLock('pessimistic_write'); return q.getOne(); }
  private findQuote(manager: EntityManager, id: string, hash: string, lock: boolean) { const q = manager.getRepository(CheckoutQuoteEntity).createQueryBuilder('quote').addSelect('quote.browserContextHash').where('quote.id = :id AND quote.browserContextHash = :hash', { id, hash }); if (lock) q.setLock('pessimistic_write'); return q.getOne(); }
  private async payload(id: string, hash: string) {
    const quote = await this.findQuote(this.db.manager, id, hash, false); if (!quote || quote.retainUntil.getTime() <= Date.now()) throw checkoutError.notFound();
    const items = await this.db.manager.find(CheckoutQuoteItemEntity, { where: { quoteId: id }, order: { position: 'ASC' } });
    const order = await this.db.manager.findOne(OrderEntity, { where: { quoteId: id } });
    const status = order ? 'PLACED' : quote.expiresAt.getTime() <= Date.now() ? 'EXPIRED' : 'READY';
    return { quoteId: quote.id, status, accountBinding: quote.accountId === null ? 'GUEST' : 'ACCOUNT', cartRevision: Number(quote.cartRevision), expiresAt: quote.expiresAt.toISOString(), contact: quote.contact, billingAddress: quote.billingAddress, shippingAddress: quote.shippingAddress, paymentMethod: quote.paymentMethod, orderNotes: quote.orderNotes, currency: quote.currency, items: items.map((i) => ({ variantId: i.variantId, productId: i.productId, slug: i.slug, name: i.name, options: i.options, imageUrl: i.imageUrl, quantity: i.quantity, unitPrice: Number(i.unitPriceCents), lineTotal: Number(i.lineTotalCents) })), totals: { subtotal: Number(quote.subtotalCents), shipping: Number(quote.shippingCents), discount: Number(quote.discountCents), tax: Number(quote.taxCents), total: Number(quote.totalCents) }, order: order ? { orderId: order.id, orderNumber: order.orderNumber, quoteId: order.quoteId, status: order.status, paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus, currency: order.currency, total: Number(order.totalCents), placedAt: order.placedAt.toISOString() } : null };
  }
  private rethrow(error: unknown): never { if (error instanceof CheckoutHttpException) throw error; throw checkoutError.unavailable(); }
}
