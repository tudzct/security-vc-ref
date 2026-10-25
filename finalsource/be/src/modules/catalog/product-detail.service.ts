import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { catalogError, CatalogHttpException } from './catalog-error';
import { ProductAssociationEntity } from './entities/product-association.entity';
import { ProductContentItemEntity } from './entities/product-content-item.entity';
import { ProductImageEntity } from './entities/product-image.entity';
import { ProductVariantImageEntity } from './entities/product-variant-image.entity';
import { ProductVariantSpecificationEntity } from './entities/product-variant-specification.entity';
import { ProductVariantEntity } from './entities/product-variant.entity';
import { ProductEntity } from './entities/product.entity';

interface ImagePayload { id: string; url: string; alt: string }
interface PairPayload { label: string; value: string }
interface SummaryPayload { id: string; slug: string; name: string; imageUrl: string; price: number; compareAtPrice: number | null; currency: 'USD'; ratingAverage: number | null; reviewCount: number; badge: string | null }
interface VariantPayload {
  id: string; sku: string; options: { color: string | null; size: string | null; memory: string | null; storage: string | null };
  colorHex: string | null; price: number; compareAtPrice: number | null; availability: 'IN_STOCK' | 'OUT_OF_STOCK'; maxQuantity: number;
  images: ImagePayload[]; specifications: PairPayload[];
}
export interface ProductDetailPayload {
  product: {
    id: string; slug: string; name: string; brand: { slug: string; name: string }; category: { slug: string; name: string }; currency: 'USD';
    ratingAverage: number | null; reviewCount: number; images: ImagePayload[]; description: string[]; features: string[];
    shippingInformation: PairPayload[]; additionalInformation: PairPayload[]; defaultVariantId: string; variants: VariantPayload[];
  };
  selectedVariantId: string;
  recommendations: { related: SummaryPayload[]; accessories: SummaryPayload[]; brandProducts: SummaryPayload[]; featured: SummaryPayload[] };
}

@Injectable()
export class ProductDetailService {
  constructor(
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
    @InjectRepository(ProductVariantEntity) private readonly variants: Repository<ProductVariantEntity>,
    @InjectRepository(ProductImageEntity) private readonly images: Repository<ProductImageEntity>,
    @InjectRepository(ProductVariantImageEntity) private readonly variantImages: Repository<ProductVariantImageEntity>,
    @InjectRepository(ProductVariantSpecificationEntity) private readonly specifications: Repository<ProductVariantSpecificationEntity>,
    @InjectRepository(ProductContentItemEntity) private readonly content: Repository<ProductContentItemEntity>,
    @InjectRepository(ProductAssociationEntity) private readonly associations: Repository<ProductAssociationEntity>,
  ) {}

  async getProductDetail(slug: string, requestedVariantId?: string): Promise<{ message: string; data: ProductDetailPayload }> {
    try {
      const product = await this.products.findOne({ where: { slug, publicationStatus: 'PUBLISHED' }, relations: { brand: true, category: true } });
      if (!product) throw catalogError.productNotFound();
      const variants = await this.variants.find({ where: { productId: product.id, publicationStatus: 'PUBLISHED' }, order: { displayOrder: 'ASC', id: 'ASC' } });
      if (variants.length === 0) throw catalogError.productNotFound();
      const defaultVariant = variants.find((variant) => variant.isDefault);
      if (!defaultVariant) throw catalogError.productNotFound();
      const selected = requestedVariantId === undefined ? defaultVariant : variants.find((variant) => variant.id === requestedVariantId);
      if (!selected) throw catalogError.variantNotFound();

      const variantIds = variants.map((variant) => variant.id);
      const [images, variantImages, specifications, content, associations] = await Promise.all([
        this.images.find({ where: { productId: product.id }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.variantImages.find({ where: { variantId: In(variantIds) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.specifications.find({ where: { variantId: In(variantIds) }, order: { displayOrder: 'ASC', id: 'ASC' } }),
        this.content.find({ where: { productId: product.id }, order: { section: 'ASC', displayOrder: 'ASC', id: 'ASC' } }),
        this.associations.find({ where: { sourceProductId: product.id }, order: { groupType: 'ASC', displayOrder: 'ASC', targetProductId: 'ASC' } }),
      ]);
      const recommendationIds = associations.map((association) => association.targetProductId);
      const recommendationProducts = recommendationIds.length === 0 ? [] : await this.products.find({ where: { id: In(recommendationIds), publicationStatus: 'PUBLISHED' } });
      const byId = new Map(recommendationProducts.map((item) => [item.id, item]));
      const summary = (item: ProductEntity): SummaryPayload => ({ id: item.id, slug: item.slug, name: item.name, imageUrl: item.imageUrl, price: Number(item.priceCents), compareAtPrice: item.compareAtPriceCents === null ? null : Number(item.compareAtPriceCents), currency: item.currency, ratingAverage: item.ratingAverage === null ? null : Number(item.ratingAverage), reviewCount: item.reviewCount, badge: item.badge });
      const group = (type: ProductAssociationEntity['groupType']): SummaryPayload[] => associations.filter((association) => association.groupType === type).map((association) => byId.get(association.targetProductId)).filter((item): item is ProductEntity => item !== undefined).slice(0, 3).map(summary);
      const pairs = (section: ProductContentItemEntity['section']): PairPayload[] => content.filter((item) => item.section === section).map((item) => ({ label: item.label ?? '', value: item.value }));
      const texts = (section: ProductContentItemEntity['section']): string[] => content.filter((item) => item.section === section).map((item) => item.value);
      const variantPayload = (variant: ProductVariantEntity): VariantPayload => ({
        id: variant.id, sku: variant.sku, options: { color: variant.color, size: variant.size, memory: variant.memory, storage: variant.storage }, colorHex: variant.colorHex,
        price: Number(variant.priceCents), compareAtPrice: variant.compareAtPriceCents === null ? null : Number(variant.compareAtPriceCents), availability: variant.availability, maxQuantity: variant.maxQuantity,
        images: variantImages.filter((image) => image.variantId === variant.id).map((image) => ({ id: image.id, url: image.url, alt: image.alt })),
        specifications: specifications.filter((specification) => specification.variantId === variant.id).map((specification) => ({ label: specification.label, value: specification.value })),
      });

      return { message: 'Product details retrieved.', data: {
        product: { id: product.id, slug: product.slug, name: product.name, brand: { slug: product.brand.slug, name: product.brand.name }, category: { slug: product.category.slug, name: product.category.name }, currency: product.currency,
          ratingAverage: product.ratingAverage === null ? null : Number(product.ratingAverage), reviewCount: product.reviewCount, images: images.map((image) => ({ id: image.id, url: image.url, alt: image.alt })),
          description: texts('DESCRIPTION'), features: texts('FEATURE'), shippingInformation: pairs('SHIPPING'), additionalInformation: pairs('ADDITIONAL'), defaultVariantId: defaultVariant.id, variants: variants.map(variantPayload) },
        selectedVariantId: selected.id,
        recommendations: { related: group('RELATED'), accessories: group('ACCESSORIES'), brandProducts: group('BRAND_PRODUCTS'), featured: group('FEATURED') },
      } };
    } catch (error: unknown) {
      if (error instanceof CatalogHttpException) throw error;
      if (error instanceof Error && /ECONNREFUSED|PROTOCOL_CONNECTION_LOST|ETIMEDOUT/i.test(error.message)) throw catalogError.unavailable();
      throw catalogError.internal();
    }
  }
}
