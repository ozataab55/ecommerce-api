import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async findAll() {
    return this.productsRepository.findMany();
  }

  async findOne(id: string) {
    const product = await this.productsRepository.findUnique(id);
    if (!product) {
      throw new NotFoundException(`Ürün bulunamadı. (id: ${id})`);
    }
    return product;
  }

  mapProductToResponse(product: { price: unknown; [key: string]: unknown }) {
    return {
      ...product,
      price: Number(product.price),
    };
  }
}
