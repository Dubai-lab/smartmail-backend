import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { UpgradePaymentDto } from './dto/upgrade-payment.dto';
import Stripe from 'stripe';
import type { Request } from 'express';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private logsService: LogsService,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');
  }

  async create(createPaymentDto: CreatePaymentDto, userId: string) {
    const { planId, ...data } = createPaymentDto;

    // If planId is provided, upgrade the user's plan
    if (planId) {
      const plan = await this.prisma.plan.findUnique({
        where: { id: planId },
      });
      if (!plan) {
        throw new NotFoundException('Plan not found');
      }

      // Update user's plan
      await this.prisma.user.update({
        where: { id: userId },
        data: { planId },
      });
    }

    const payment = await this.prisma.payment.create({
      data: {
        ...data,
        userId,
        planId,
        transactionId: data.transactionId || '',
      },
      include: {
        user: true,
        plan: true,
      },
    });
    this.logsService
      .createSystemLog(
        userId,
        'SYSTEM',
        'PAYMENT_SUCCESS',
        `transactionId=${payment.transactionId}, amount=${payment.amount}`,
      )
      .catch(() => void 0);
    return payment;
  }

  async findAll(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      include: {
        plan: true,
      },
    });
  }

  async findOne(id: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        user: true,
        plan: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.payment.update({
      where: { id },
      data: updatePaymentDto,
      include: {
        user: true,
        plan: true,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);

    return this.prisma.payment.delete({
      where: { id },
    });
  }

  async findAllAdmin() {
    return this.prisma.payment.findMany({
      include: {
        user: true,
        plan: true,
      },
    });
  }

  // Additional methods for payment processing
  async processPayment(paymentId: string, userId: string) {
    // Here you would integrate with a payment gateway like Stripe, PayPal, etc.
    // For now, we'll just mark the payment as successful
    const payment = await this.prisma.payment.update({
      where: {
        id: paymentId,
        userId,
      },
      data: {
        status: 'SUCCESS',
      },
      include: {
        user: true,
        plan: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  // Refund payment with Stripe
  async refundPayment(paymentId: string, userId: string, amount?: number) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
      },
      include: {
        user: true,
        plan: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'SUCCESS') {
      throw new Error('Payment must be successful to refund');
    }

    const refundAmount = amount !== undefined ? amount : payment.amount;

    try {
      // Create Stripe refund
      await this.stripe.refunds.create({
        payment_intent: payment.transactionId,
        amount: Math.round(refundAmount * 100), // Convert to cents
      });

      // Update payment status
      const updatedPayment = await this.prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'REFUNDED' },
        include: {
          user: true,
          plan: true,
        },
      });

      return updatedPayment;
    } catch (error: any) {
      throw new Error(
        `Refund failed: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  // Upgrade plan with Stripe payment
  async upgradePlan(upgradePaymentDto: UpgradePaymentDto, userId: string) {
    const { planId, paymentMethodId } = upgradePaymentDto;

    // Get plan details
    const plan = await this.prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    // Get user details
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    try {
      // Create Stripe payment intent
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(plan.price * 100), // Convert to cents
        currency: 'usd',
        payment_method: paymentMethodId,
        confirm: true,
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: 'never',
        },
        metadata: {
          userId,
          planId,
          planName: plan.name,
        },
      });

      // Update user's plan
      await this.prisma.user.update({
        where: { id: userId },
        data: { planId },
      });
      this.logsService
        .createSystemLog(
          userId,
          'SYSTEM',
          'USER_PLAN_CHANGED',
          `User ${userId} -> plan ${planId}`,
        )
        .catch(() => void 0);

      // Create payment record
      const payment = await this.prisma.payment.create({
        data: {
          userId,
          planId,
          amount: plan.price,
          method: upgradePaymentDto.method,
          transactionId: paymentIntent.id,
          status: paymentIntent.status === 'succeeded' ? 'SUCCESS' : 'PENDING',
        },
        include: {
          user: true,
          plan: true,
        },
      });

      this.logsService
        .createSystemLog(
          userId,
          'SYSTEM',
          'PAYMENT_SUCCESS',
          `transactionId=${payment.transactionId}, amount=${payment.amount}`,
        )
        .catch(() => void 0);

      return {
        payment,
        clientSecret: paymentIntent.client_secret,
      };
    } catch (error: any) {
      throw new Error(
        `Payment failed: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  // Create Stripe checkout session for subscription
  async createCheckoutSession(
    planId: string,
    userId: string,
    successUrl?: string,
    cancelUrl?: string,
  ) {
    const plan = await this.prisma.plan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Use provided URLs or defaults
    const finalSuccessUrl =
      successUrl ||
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment?success=true`;
    const finalCancelUrl =
      cancelUrl ||
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pricing`;

    // For FREE plan, don't create subscription - just redirect to success
    if (plan.type === 'FREE') {
      return {
        sessionId: null,
        url: finalSuccessUrl,
        isFree: true,
      };
    }

    // Calculate discounted price if discount is active
    let finalPrice = plan.price;
    let discountApplied = false;

    if (
      plan.isDiscountActive &&
      plan.discountPercent &&
      plan.discountPercent > 0
    ) {
      const now = new Date();

      // Check if discount is within date range (if dates are set)
      const isWithinDateRange =
        (!plan.discountStart || new Date(plan.discountStart) <= now) &&
        (!plan.discountEnd || new Date(plan.discountEnd) >= now);

      if (isWithinDateRange) {
        finalPrice = plan.price * (1 - plan.discountPercent / 100);
        discountApplied = true;
      }
    }

    // For paid plans, create subscription instead of one-time payment
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${plan.name} Plan${discountApplied ? ` (${plan.discountPercent}% off)` : ''}`,
              description: `Monthly subscription to ${plan.name} plan${discountApplied ? ` - ${plan.discountPercent}% discount applied` : ''}`,
            },
            unit_amount: Math.round(finalPrice * 100),
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${finalSuccessUrl}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: finalCancelUrl,
      customer_email: user.email,
      metadata: {
        userId,
        planId,
        planName: plan.name,
        discountApplied: discountApplied.toString(),
        originalPrice: plan.price.toString(),
        discountPercent: plan.discountPercent?.toString() || '0',
      },
    });

    return { sessionId: session.id, url: session.url };
  }

  // Handle Stripe webhook
  async handleWebhook(event: Stripe.Event) {
    try {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object;
          // Ensure payment is completed
          if (session.payment_status !== 'paid') break;

          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          const userId = (session.metadata as any)?.userId as
            | string
            | undefined;
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          const planId = (session.metadata as any)?.planId as
            | string
            | undefined;

          if (userId && planId) {
            console.log(
              'Webhook: Processing checkout.session.completed for userId:',
              userId,
              'planId:',
              planId,
            );

            // For subscriptions, get subscription details
            if (session.mode === 'subscription' && session.subscription) {
              const subscription = await this.stripe.subscriptions.retrieve(
                session.subscription as string,
              );

              console.log(
                'Webhook: Subscription retrieved:',
                subscription.id,
                'status:',
                subscription.status,
              );

              // Get subscription timestamps from the first subscription item
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
              const currentPeriodStart = (subscription as any).items?.data?.[0]
                ?.current_period_start;
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
              const currentPeriodEnd = (subscription as any).items?.data?.[0]
                ?.current_period_end;

              // Update user with subscription details
              const updatedUser = await this.prisma.user.update({
                where: { id: userId },
                data: {
                  planId,
                  subscriptionId: subscription.id,
                  subscriptionStart: new Date(currentPeriodStart * 1000),
                  subscriptionEnd: new Date(currentPeriodEnd * 1000),
                  isSubscriptionActive: subscription.status === 'active',
                },
              });

              console.log(
                'Webhook: User updated with subscription details:',
                updatedUser.id,
              );

              // Create payment record for subscription
              const existing = await this.prisma.payment.findFirst({
                where: { transactionId: session.id, userId },
              });
              if (!existing) {
                const payment = await this.prisma.payment.create({
                  data: {
                    userId,
                    planId,
                    amount: (session.amount_total || 0) / 100,
                    method: 'CARD',
                    transactionId: session.id,
                    status: 'SUCCESS',
                    subscriptionId: subscription.id,
                    isSubscription: true,
                  },
                });
                console.log('Webhook: Payment record created:', payment.id);
              }
            } else {
              // Handle one-time payments (shouldn't happen for paid plans now)
              console.log(
                'Webhook: Processing one-time payment for userId:',
                userId,
              );
              const updatedUser = await this.prisma.user.update({
                where: { id: userId },
                data: { planId },
              });

              console.log('Webhook: User plan updated:', updatedUser.id);

              const existing = await this.prisma.payment.findFirst({
                where: { transactionId: session.id, userId },
              });
              if (!existing) {
                const payment = await this.prisma.payment.create({
                  data: {
                    userId,
                    planId,
                    amount: (session.amount_total || 0) / 100,
                    method: 'CARD',
                    transactionId: session.id,
                    status: 'SUCCESS',
                  },
                });
                console.log('Webhook: Payment record created:', payment.id);
              }
            }
          }
          break;
        }
        case 'invoice.payment_succeeded': {
          // Handle successful subscription renewal
          const invoice = event.data.object;
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          const subscriptionId = (invoice as any).subscription as string;

          if (subscriptionId) {
            const subscription =
              await this.stripe.subscriptions.retrieve(subscriptionId);

            // Get subscription timestamps from the first subscription item
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
            const currentPeriodEnd = (subscription as any).items?.data?.[0]
              ?.current_period_end;

            // Update subscription end date
            await this.prisma.user.updateMany({
              where: { subscriptionId },
              data: {
                subscriptionEnd: new Date(currentPeriodEnd * 1000),
                isSubscriptionActive: true,
              },
            });

            // Create payment record for renewal
            const user = await this.prisma.user.findFirst({
              where: { subscriptionId },
            });

            if (user) {
              await this.prisma.payment.create({
                data: {
                  userId: user.id,
                  planId: user.planId,
                  amount: (invoice.amount_paid || 0) / 100,
                  method: 'CARD',
                  transactionId: invoice.id,
                  status: 'SUCCESS',
                  subscriptionId,
                  isSubscription: true,
                },
              });
            }
          }
          break;
        }
        case 'invoice.payment_failed': {
          // Handle failed subscription payment
          const invoice = event.data.object;
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          const subscriptionId = (invoice as any).subscription as string;

          if (subscriptionId) {
            // Mark subscription as inactive
            await this.prisma.user.updateMany({
              where: { subscriptionId },
              data: {
                isSubscriptionActive: false,
              },
            });
          }
          break;
        }
        case 'customer.subscription.deleted': {
          // Handle subscription cancellation
          const subscription = event.data.object;

          await this.prisma.user.updateMany({
            where: { subscriptionId: subscription.id },
            data: {
              isSubscriptionActive: false,
              subscriptionEnd: new Date(), // Set end date to now
            },
          });
          break;
        }
        default:
          console.log(`Unhandled event type ${event.type}`);
      }
    } catch (err) {
      console.error('Webhook handling error:', err);
    }
  }

  // Verify signature and handle webhook using raw body
  async verifyAndHandleRawWebhook(req: Request) {
    const signature = req.headers['stripe-signature'] as string | undefined;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!signature || !webhookSecret) {
      console.error('Missing Stripe signature or webhook secret');
      return { received: false };
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const rawBody = (req as any).rawBody || (req as any).body;
      const event = this.stripe.webhooks.constructEvent(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        rawBody,
        signature,
        webhookSecret,
      );
      await this.handleWebhook(event);
      return { received: true };
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return { received: false };
    }
  }

  // Verify checkout session and update plan if needed (fallback for when webhooks fail)
  async verifyCheckoutSession(sessionId: string, userId: string) {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);

      console.log('verifyCheckoutSession: sessionId:', sessionId);
      console.log('verifyCheckoutSession: userId:', userId);
      console.log(
        'verifyCheckoutSession: session.payment_status:',
        session.payment_status,
      );
      console.log('verifyCheckoutSession: session.metadata:', session.metadata);
      console.log('verifyCheckoutSession: session.mode:', session.mode);
      console.log(
        'verifyCheckoutSession: session.subscription:',
        session.subscription,
      );

      if (
        session.payment_status === 'paid' &&
        session.metadata?.userId?.trim() === userId?.trim()
      ) {
        console.log('verifyCheckoutSession: userId match, updating plan');

        const planId = session.metadata?.planId;

        if (planId) {
          // For subscriptions, get subscription details
          if (session.mode === 'subscription' && session.subscription) {
            console.log('verifyCheckoutSession: Processing subscription mode');
            const subscription = await this.stripe.subscriptions.retrieve(
              session.subscription as string,
            );

            console.log(
              'verifyCheckoutSession: Full subscription object:',
              JSON.stringify(subscription, null, 2),
            );

            // Get subscription timestamps - they are in the first subscription item
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
            const currentPeriodStart = (subscription as any).items?.data?.[0]
              ?.current_period_start;
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
            const currentPeriodEnd = (subscription as any).items?.data?.[0]
              ?.current_period_end;

            console.log('verifyCheckoutSession: Subscription retrieved:', {
              id: subscription.id,
              status: subscription.status,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              current_period_start: currentPeriodStart,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              current_period_end: currentPeriodEnd,
            });

            // Validate timestamps are valid numbers
            if (
              typeof currentPeriodStart !== 'number' ||
              typeof currentPeriodEnd !== 'number'
            ) {
              console.error('Invalid subscription timestamps:', {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                currentPeriodStart,
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                currentPeriodEnd,
              });
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
              console.error('Subscription items:', (subscription as any).items);
              return {
                success: false,
                message: 'Invalid subscription data from Stripe',
              };
            }

            const subscriptionStartDate = new Date(currentPeriodStart * 1000);
            const subscriptionEndDate = new Date(currentPeriodEnd * 1000);

            console.log(
              'verifyCheckoutSession: Updating user with subscription details:',
              {
                userId,
                planId,
                subscriptionId: subscription.id,
                subscriptionStart: subscriptionStartDate,
                subscriptionEnd: subscriptionEndDate,
                isSubscriptionActive: subscription.status === 'active',
              },
            );

            // Update user with subscription details
            const updatedUser = await this.prisma.user.update({
              where: { id: userId },
              data: {
                planId,
                subscriptionId: subscription.id,
                subscriptionStart: subscriptionStartDate,
                subscriptionEnd: subscriptionEndDate,
                isSubscriptionActive: subscription.status === 'active',
              },
              include: { plan: true },
            });

            console.log('verifyCheckoutSession: User updated successfully:', {
              id: updatedUser.id,
              email: updatedUser.email,
              planId: updatedUser.planId,
              subscriptionId: updatedUser.subscriptionId,
              subscriptionStart: updatedUser.subscriptionStart,
              subscriptionEnd: updatedUser.subscriptionEnd,
              isSubscriptionActive: updatedUser.isSubscriptionActive,
            });

            // Check if payment record already exists
            const existingPayment = await this.prisma.payment.findFirst({
              where: {
                transactionId: session.id,
                userId,
              },
            });

            if (!existingPayment) {
              // Create payment record for subscription
              const payment = await this.prisma.payment.create({
                data: {
                  userId,
                  planId,
                  amount: (session.amount_total || 0) / 100,
                  method: 'CARD',
                  transactionId: session.id,
                  status: 'SUCCESS',
                  subscriptionId: subscription.id,
                  isSubscription: true,
                },
              });
              console.log(
                'verifyCheckoutSession: Payment record created:',
                payment.id,
              );
            } else {
              console.log(
                'verifyCheckoutSession: Payment record already exists:',
                existingPayment.id,
              );
            }
          } else {
            // Handle one-time payments (fallback)
            console.log(
              'verifyCheckoutSession: Processing one-time payment mode',
            );
            const updatedUser = await this.prisma.user.update({
              where: { id: userId },
              data: { planId },
              include: { plan: true },
            });

            console.log('verifyCheckoutSession: User plan updated:', {
              id: updatedUser.id,
              email: updatedUser.email,
              planId: updatedUser.planId,
            });

            const existingPayment = await this.prisma.payment.findFirst({
              where: {
                transactionId: session.id,
                userId,
              },
            });

            if (!existingPayment) {
              const payment = await this.prisma.payment.create({
                data: {
                  userId,
                  planId,
                  amount: (session.amount_total || 0) / 100,
                  method: 'CARD',
                  transactionId: session.id,
                  status: 'SUCCESS',
                },
              });
              console.log(
                'verifyCheckoutSession: Payment record created:',
                payment.id,
              );
            } else {
              console.log(
                'verifyCheckoutSession: Payment record already exists:',
                existingPayment.id,
              );
            }
          }

          return { success: true, message: 'Plan updated successfully' };
        } else {
          console.error(
            'verifyCheckoutSession: planId is missing from metadata',
          );
          return {
            success: false,
            message: 'Plan ID missing from session metadata',
          };
        }
      } else {
        console.log(
          'verifyCheckoutSession: userId mismatch or payment not paid',
          {
            paymentStatus: session.payment_status,
            metadataUserId: session.metadata?.userId,
            providedUserId: userId,
          },
        );
      }

      return {
        success: false,
        message: 'Payment not completed or invalid session',
      };
    } catch (error) {
      console.error('Error verifying checkout session:', error);
      return { success: false, message: 'Failed to verify payment' };
    }
  }

  // Cancel user subscription
  async cancelSubscription(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.subscriptionId) {
      throw new NotFoundException('No active subscription found');
    }

    try {
      // Cancel subscription at period end
      await this.stripe.subscriptions.update(user.subscriptionId, {
        cancel_at_period_end: true,
      });

      // Update user record
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          isSubscriptionActive: false,
        },
      });

      return { success: true, message: 'Subscription cancelled successfully' };
    } catch (error: any) {
      throw new Error(
        `Failed to cancel subscription: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  // Reactivate cancelled subscription
  async reactivateSubscription(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.subscriptionId) {
      throw new NotFoundException('No subscription found');
    }

    try {
      // Reactivate subscription
      await this.stripe.subscriptions.update(user.subscriptionId, {
        cancel_at_period_end: false,
      });

      // Update user record
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          isSubscriptionActive: true,
        },
      });

      return {
        success: true,
        message: 'Subscription reactivated successfully',
      };
    } catch (error: any) {
      throw new Error(
        `Failed to reactivate subscription: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }
}
