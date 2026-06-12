import { Controller, Post, Body} from '@nestjs/common';
import { OrderService } from './order.service';
import { Order } from 'generated/prisma/client';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@Body()body : {userId: number, cartId: number}): Promise<Order>{
    return await this.orderService.createOrder(body.userId, body.cartId);
  }

}
