import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  // OpenAPI swagger dokümantasyonu
  const config = new DocumentBuilder()
    .setTitle('E-Ticaret Backend API')
    .setDescription('Ürün, sepet, kimlik doğrulama ve sipariş işlemleri için RESTful API')
    .setVersion('1.0')
    .addTag('products', 'Ürün yönetimi')
    .addTag('cart', 'Sepet yönetimi')
    .addTag('auth', 'Kimlik doğrulama (JWT)')
    .addTag('orders', 'Sipariş işlemleri')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  const url = await app.getUrl();
  console.log(`Uygulama çalışıyor: ${url}`);
  console.log(`📚 Swagger dokümantasyonu: ${url}/api/docs\n`);
}
bootstrap();
