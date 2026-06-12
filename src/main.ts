import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); 

  app.use(
    '/payments/webhook',
    express.raw({ type: 'application/json' }),
  );
  console.log("🚀 ~ process.env.STRIPE_SECRET_KEY:", process.env.STRIPE_SECRET_KEY)


  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();