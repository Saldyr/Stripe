import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PaymentModule } from './payment/payment.module';
import { ConfigModule } from '@nestjs/config';
import { ProductModule } from './product/product.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { PrismaModule } from 'prisma/prisma.module';
import { UserModule } from './user/user.module';


@Module({
  imports: [ ConfigModule.forRoot({ isGlobal: true }), PrismaModule ,PaymentModule, ProductModule, CartModule, OrderModule, UserModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
