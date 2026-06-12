import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import Stripe from 'stripe';

@Injectable()
export class PaymentsService {
  private _stripe: InstanceType<typeof Stripe>;

  constructor(private readonly prisma: PrismaService) {
    this._stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }

  // ==========================================
  //        Création d'une session de paiement
  // ==========================================
  async createCheckoutSession(orderId: number, userId: number) {
    // On récupère tous les articles de la commande depuis la base
    // avec include on récupère aussi les infos du produit
    // notamment le stripePriceId qui est l'identifiant du prix sur Stripe
    const orderItems = await this.prisma.orderItem.findMany({
      where: { orderId },
      include: { product: true },
    });

    // Si aucun article trouvé, la commande n'existe pas
    if (orderItems.length === 0) {
      throw new NotFoundException('Commande introuvable');
    }

    // Création de la page de paiement Stripe
    const session = await this._stripe.checkout.sessions.create({
      success_url: 'http://success.html',
      cancel_url: 'http://cancel.html',
      line_items: orderItems.map((item) => ({
        // Pour chaque article de la commande on crée un line_item Stripe
        price: item.product.stripePriceId, // identifiant du prix créé sur le dashboard Stripe
        quantity: item.quantity, // et la quantité commandée
      })),
      mode: 'payment', // paiement unique
      metadata: { 
        orderId: String(orderId),
        userId: String(userId),
        }, // Important <-- c'est le pont entre stripe et la bdd
    },
    {idempotencyKey: `order-${orderId}`} // on retourne une session même après plusieurs cliques
  );

    // On lie la session Stripe de la commande en base
    await this.prisma.order.update({
      where: { id: orderId },
      data: { stripeSessionId: session.id },
    });
    return session;
  }

  // ==========================================
  //      Session payé (Webhook session.completed)
  // ==========================================

  async handlePaymentSuccess(session: any) {
    const orderId = Number(session.metadata.orderId);

    // On met à jour la cession concernée en la trouvant avec son id dans les metadatas et on update le statut
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID' },
    });

    const orderItems = await this.prisma.orderItem.findMany({ // on cherche les commandes qui sont payé 
      where: { orderId },
    });

    // Puis pour chaque article on décremente le stock de produit par le nombre de produit de la commande
    for (const item of orderItems) {
      await this.prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
    console.log("Commande réalisé avec succès, j'ai bien récupérer mon argent 💶💶")
  }
}