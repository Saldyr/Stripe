import { Injectable } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { User } from 'generated/prisma/client';
import Stripe from 'stripe';


@Injectable()
export class UserService {

  private _stripe: InstanceType<typeof Stripe>;

  constructor(private readonly prisma: PrismaService) {
    this._stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  }

  
  async createUser(name: string): Promise<User> {
    const customer = await this._stripe.customers.create({ name })
    return await this.prisma.user.create({
      data: {
        name,
        customerId: customer.id,
      }
    });
  }

  async updateUser(id: number, name: string): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data: { name }
    });
  }
}

