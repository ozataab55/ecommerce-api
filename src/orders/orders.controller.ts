import { Controller, Post, Get, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Sepeti siparişe dönüştürür',
    description: 'Sepetteki ürünlerden sipariş oluşturulur, toplam tutar hesaplanır. İsteğe bağlı: Bearer token ile giriş yapılmışsa sipariş kullanıcıya bağlanır.',
  })
  @ApiResponse({ status: 201, description: 'Sipariş oluşturuldu.' })
  @ApiResponse({ status: 400, description: 'Sepet boş veya yetersiz stok.' })
  @ApiResponse({ status: 404, description: 'Sepet bulunamadı.' })
  async create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user?: { id: string },
  ): Promise<OrderResponseDto> {
    return this.ordersService.create(dto, user?.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sipariş detayı (korumalı)' })
  @ApiResponse({ status: 200, description: 'Sipariş detayı.' })
  @ApiResponse({ status: 401, description: 'Yetkisiz.' })
  @ApiResponse({ status: 404, description: 'Sipariş bulunamadı.' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ): Promise<OrderResponseDto> {
    return this.ordersService.findOne(id, user.id);
  }
}
