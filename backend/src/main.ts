import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NotFoundFilter } from './filters/not-found.filter';

async function bootstrap() {
  console.log('NODE_ENV inside Nest:', process.env.NODE_ENV);
  
  const app = await NestFactory.create(AppModule, {rawBody: true,});

  // Trust Railway's upstream proxy
  app.getHttpAdapter().getInstance().enable('trust proxy');

  // Parse HTTP-only cookies
  app.use(cookieParser());

  // Register not found APIs globally
  app.useGlobalFilters(new NotFoundFilter());

  // Enable CORS
  const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://motopartng-frontend.vercel.app',
  'https://motopartng.com',
  'https://motopartng-backend-production.up.railway.app',
  'https://www.motopartng.com',
  process.env.FRONTEND_URL,
].filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`),
        false,
      );
    },
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger UI
  const config = new DocumentBuilder()
    .setTitle('AutoParts API')
    .setDescription('API documentation for AutoParts backend')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Railway provides PORT in production
  const port = process.env.PORT || 3001;

  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Application is successfully running on port: ${port}`);
  console.log(`📝 Swagger UI configured at /api`);
}

bootstrap();