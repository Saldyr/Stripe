import {
  Controller,
  ParseIntPipe,
  Post,
  Param,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import Stripe from 'stripe';
import { PaymentsService } from './payment.service';


@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentService: PaymentsService) {}
  
  private  stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  @Post('webhook')
  async handleWebhook(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const sig = req.headers['stripe-signature'];

    let event: any;
    
    
    try {
      event = this.stripe.webhooks.constructEvent(
        req.body,
        sig!,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch (err: any) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;

      await this.paymentService.handlePaymentSuccess(session)
      console.log('💰 PAIEMENT OK');
      console.log('Session:', session.id);
    }

    return res.json({ received: true });
  }

  @Post('checkout/:orderId')
  async createStripeSession(@Param('orderId', ParseIntPipe) id: number){
    return await this.paymentService.createCheckoutSession(id, 1)
  }
}
// stripe listen --forward-to localhost:3000/payments/webhook