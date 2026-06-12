import { Controller, Post, Body, Param, Delete, ParseIntPipe, Patch, Res, Get } from '@nestjs/common';
import { CartService } from './cart.service';
import { Cart, CartItem } from 'generated/prisma/browser';


@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  //  Création de panier
  @Post()
  async createCart(@Body()body: {userId: number}): Promise<Cart> {
    return await this.cartService.createCart(body);
  }


  // Ajouter un produit
  @Post('add-item')
  async addItem(@Body() body: {cartId: number, productId: number, quantity: number}): Promise<CartItem>{
    return await this.cartService.addItem(body)
  }


  // Supprimer un produit du panier
  @Delete('item/:id')
  async removeItem(@Param('id', ParseIntPipe) id: number): Promise<CartItem>{
    return await this.cartService.removeItem(id)
  }


  // Modifier la quantité du produit 
  @Patch('item/:id')
  async updateQuantityItem(@Param('id', ParseIntPipe) id: number,@Body()body: {quantity: number}): Promise<CartItem>{
    return await this.cartService.updateCartItem(id, body.quantity)
  }

  // Calculer le total du panier 
  @Get(':id/total')
  async totalCart(@Param('id', ParseIntPipe) id: number): Promise<number>{
    return await this.cartService.totalPrice(id)
  }
}
