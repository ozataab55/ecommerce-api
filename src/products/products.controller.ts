import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { ProductResponseDto } from './dto/product-response.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Ürün listesini getirir' })
  @ApiResponse({ status: 200, description: 'Ürün listesi başarıyla döndü.' })
  async findAll(): Promise<ProductResponseDto[]> {
    const products = await this.productsService.findAll();
    return products.map((p) => this.productsService.mapProductToResponse(p) as ProductResponseDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Tekil ürün detayını getirir' })
  @ApiParam({ name: 'id', description: 'Ürün ID' })
  @ApiResponse({ status: 200, description: 'Ürün detayı.' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı.' })
  async findOne(@Param('id') id: string): Promise<ProductResponseDto> {
    const product = await this.productsService.findOne(id);
    return this.productsService.mapProductToResponse(product) as ProductResponseDto;
  }
}
