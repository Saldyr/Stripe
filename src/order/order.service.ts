import { Injectable } from '@nestjs/common';
import { Order, PaymentStatusEnum} from 'generated/prisma/client';
import { PrismaService } from 'prisma/prisma.service';
import { CartService } from 'src/cart/cart.service';



@Injectable()
export class OrderService {
  constructor(
    private readonly cartService: CartService,
    private readonly prisma: PrismaService,
  ){}

  // ==========================================
  //      Créer une commande
  // ==========================================
  async createOrder(userId: number, cartId: number): Promise<Order> {

    // 1. totalCart calcul le total des produits du panier
    const totalCart = await this.cartService.totalPrice(cartId)

    // 2. On récupère tous les produits dans un panier
    const cartItems = await this.prisma.cartItem.findMany({
      where: { cartId },
      include: { product: true }, // on récupère aussi les infos du produit (nom, prix, stock...) pour chaque item
    });



  //3.  On crée la commande en base 
  const order = await this.prisma.order.create({
      data: {
        userId, // avec l'utilisateur concerné
        status: PaymentStatusEnum.PENDING, // par défaut on met le statut en attente
        total: totalCart // puis le total du panier concerné
      }
    });


    //4. Pour chaque article du panier, on crée un OrderItem 
    // qui représente la "photo" de l'article au moment de la commande
    //On sauvegarde le prix unitaire (unitPrice) car le prix du produit qui peux changer dans le futur
    await this.prisma.orderItem.createMany({
      data: cartItems.map((item) => ({
        orderId: order.id, // lien vers la commande créée à l'étape 3
        productId: item.productId, // quel produit
        quantity: item.quantity, // combien d'unités
        unitPrice: item.product.price, // prix au moment de la commande
      })),
    });

    return order;
  }
}
