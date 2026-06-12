import { Injectable } from '@nestjs/common';
import { Product } from 'generated/prisma/client';
import { PrismaService } from 'prisma/prisma.service';


@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService){}

  async createProduct(name: string, price: number, stock: number, stripePriceId: string): Promise<Product>{
    return await this.prisma.product.create({data: {
      name,
      price,
      stock,
      stripePriceId
    }})
  }

  async findProductById(id: number): Promise<Product> {
    return await this.prisma.product.findUniqueOrThrow({ where: {id}});
  }

  async updateStock(id: number, quantity: number): Promise<Product>{
    return await this.prisma.product.update({
      where: {id},
      data: {stock: quantity}
    })
  }
}
