import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // CORS
  app.enableCors({
    origin:
      process.env.CORS_ORIGIN?.split(',').map((s) => s.trim()).filter(Boolean) ?? [
        'http://localhost:3000',
      ],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('PK Business OS API')
    .setDescription('Business Operating System for Literary House')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || process.env.CORE_API_PORT || 4000;
  await app.listen(port);
  console.log(`Core API running on http://127.0.0.1:${port}`);
}
bootstrap();
