import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe } from '@nestjs/common';
import { ProductService } from './product.service';
import { Product } from 'generated/prisma/client';


@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  async createProduct(@Body() body: {name: string, price: number, stock: number, stripePriceId: string}): Promise<Product> {
    const {name, price, stock, stripePriceId} = body;
    return await this.productService.createProduct(name, price, stock, stripePriceId);
  }

  @Get(':id')
  async findOneProduct(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return await this.productService.findProductById(id);
  }

  @Patch(':id')
  async updateStock(@Param('id', ParseIntPipe) id: number,@Body() body: { quantity: number }): Promise<Product>{
    return await this.productService.updateStock(id, body.quantity)
  }
}
