import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { Cart, CartItem } from 'generated/prisma/browser';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  //        Créer un panier
  // ==========================================
  async createCart(body: { userId: number }): Promise<Cart> {
    // On récupère un client
    const userId = body.userId;

    // avant de créer un panier on vérifie s'il en possède déjà un
    if (!(await this.prisma.cart.findFirst({ where: { userId } }))) {
      // création du panier
      return await this.prisma.cart.create({ data: { userId } });
    }
    // Ou signale une erreur
    throw new ConflictException('Un panier existe déjà');
  }

  // ==========================================
  //         Ajouter un produit au panier
  // ==========================================
  async addItem(body: {
    cartId: number;
    productId: number;
    quantity: number;
  }): Promise<CartItem> {
    const { cartId, productId, quantity } = body;

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException('Produit introuvable');
    }

    if (product.stock < quantity) {
      throw new ConflictException('Produit en rupture de stock');
    }
    return await this.prisma.cartItem.create({
      data: {
        cartId,
        productId,
        quantity,
      },
    });
  }

  // ==========================================
  //      MEttre à jour un produit
  // ==========================================
  async updateCartItem(itemId: number, quantity: number): Promise<CartItem> {
    return await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  // ==========================================
  //      Supprimer un produit
  // ==========================================
  async removeItem(id: number): Promise<CartItem> {
    return await this.prisma.cartItem.delete({ where: { id } });
  }

  // ==========================================
  //    Total panier
  // ==========================================

  async totalPrice(cartId: number): Promise<number> {
    const cartItems = await this.prisma.cartItem.findMany({
      where: { cartId },
      include: { product: true }, // retourne chaque CartItem avec son produit inclus dedans
    });
     return cartItems.reduce((acc, item) => { // acc c'est l'accumulateur, il commence à 0
      return acc + item.product.price * item.quantity; // Pour chaque item on ajoute prix × quantité
    }, 0); // À la fin total contient la somme de tout
  }
}
