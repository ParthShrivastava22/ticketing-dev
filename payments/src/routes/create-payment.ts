import express from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import {
  requireAuth,
  validateRequest,
  NotAuthorizedError,
  NotFoundError,
  BadRequestError,
} from "@digitalassetps/common";
import { Order, OrderStatus } from "../models/order";
import { stripe } from "../stripe";
import { Payment } from "../models/payment";
import { PaymentCreatedPublisher } from "../events/publishers/payment-created-publisher";
import { natsWrapper } from "../nats-wrapper";

const router = express.Router();

const bodySchema = z.object({
  orderId: z.string().trim().min(1, {
    message: "Order ID cannot be empty",
  }),
});

router.post(
  "/api/payments",
  requireAuth,
  validateRequest(bodySchema),
  async (req: Request, res: Response) => {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) throw new NotFoundError();
    if (order.userId !== req.currentUser!.id) throw new NotAuthorizedError();
    if (order.status === OrderStatus.Cancelled)
      throw new BadRequestError("The order is cancelled, cannot pay for it");

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.price * 100),
      currency: "usd",
      confirm: true,
      payment_method: "pm_card_visa",
      allowed_payment_method_types: ["card"],
      metadata: {
        orderId: order.id,
        userId: order.userId,
      },
    });

    if (paymentIntent.status !== "succeeded") {
      throw new BadRequestError("Payment has not succeeded");
    }

    const payment = Payment.build({
      orderId,
      paymentIntentId: paymentIntent.id,
    });

    await payment.save();

    const publisher = new PaymentCreatedPublisher(natsWrapper.client);

    publisher.publish({
      id: payment.id,
      orderId: order.id,
      paymentIntentId: paymentIntent.id,
    });

    res.status(201).send({ id: payment.id });
  },
);

export { router as createPaymentRouter };
