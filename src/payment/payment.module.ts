import { Global, Module } from '@nestjs/common';
import { PaymentsService } from './payment.service';
import { PaymentsController } from './payment.controller';
import { OrderModule } from 'src/order/order.module';
import { PrismaModule } from 'prisma/prisma.module';

@Module({
  imports: [OrderModule,PrismaModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentModule {}
