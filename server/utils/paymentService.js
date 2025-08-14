const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');

class PaymentService {
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return paymentIntent;
    } catch (error) {
      console.error('Payment intent creation failed:', error);
      throw error;
    }
  }

  async processPayment(paymentIntentId, bookingId, userId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status === 'succeeded') {
        // Create payment record
        const payment = await Payment.create({
          booking: bookingId,
          user: userId,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency.toUpperCase(),
          paymentMethod: 'stripe',
          paymentIntentId: paymentIntent.id,
          status: 'completed',
          transactionId: paymentIntent.id,
          gateway: 'stripe',
          gatewayResponse: {
            success: true,
            message: 'Payment successful',
            code: paymentIntent.status,
            data: paymentIntent
          }
        });

        return payment;
      } else {
        throw new Error(`Payment failed: ${paymentIntent.status}`);
      }
    } catch (error) {
      console.error('Payment processing failed:', error);
      throw error;
    }
  }

  async refundPayment(paymentIntentId, amount = null, reason = 'Customer request') {
    try {
      const refundParams = {
        payment_intent: paymentIntentId,
        reason: 'requested_by_customer',
      };

      if (amount) {
        refundParams.amount = Math.round(amount * 100);
      }

      const refund = await stripe.refunds.create(refundParams);

      // Update payment record
      const payment = await Payment.findOne({ paymentIntentId });
      if (payment) {
        await payment.processRefund(
          amount || payment.amount / 100,
          reason
        );
      }

      return refund;
    } catch (error) {
      console.error('Refund processing failed:', error);
      throw error;
    }
  }

  async createCustomer(user) {
    try {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        phone: user.phone,
        metadata: {
          userId: user._id.toString()
        }
      });

      return customer;
    } catch (error) {
      console.error('Customer creation failed:', error);
      throw error;
    }
  }

  async createSetupIntent(customerId) {
    try {
      const setupIntent = await stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });

      return setupIntent;
    } catch (error) {
      console.error('Setup intent creation failed:', error);
      throw error;
    }
  }

  async attachPaymentMethod(customerId, paymentMethodId) {
    try {
      const paymentMethod = await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      return paymentMethod;
    } catch (error) {
      console.error('Payment method attachment failed:', error);
      throw error;
    }
  }

  async getPaymentMethods(customerId) {
    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data;
    } catch (error) {
      console.error('Payment methods retrieval failed:', error);
      throw error;
    }
  }

  async deletePaymentMethod(paymentMethodId) {
    try {
      const paymentMethod = await stripe.paymentMethods.detach(paymentMethodId);
      return paymentMethod;
    } catch (error) {
      console.error('Payment method deletion failed:', error);
      throw error;
    }
  }

  async createSubscription(customerId, priceId, metadata = {}) {
    try {
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        metadata,
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      return subscription;
    } catch (error) {
      console.error('Subscription creation failed:', error);
      throw error;
    }
  }

  async cancelSubscription(subscriptionId) {
    try {
      const subscription = await stripe.subscriptions.cancel(subscriptionId);
      return subscription;
    } catch (error) {
      console.error('Subscription cancellation failed:', error);
      throw error;
    }
  }

  async getInvoice(invoiceId) {
    try {
      const invoice = await stripe.invoices.retrieve(invoiceId);
      return invoice;
    } catch (error) {
      console.error('Invoice retrieval failed:', error);
      throw error;
    }
  }

  async handleWebhook(event) {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSuccess(event.data.object);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailure(event.data.object);
          break;
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSuccess(event.data.object);
          break;
        case 'invoice.payment_failed':
          await this.handleInvoicePaymentFailure(event.data.object);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Webhook handling failed:', error);
      throw error;
    }
  }

  async handlePaymentSuccess(paymentIntent) {
    const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
    if (payment) {
      await payment.updateStatus('completed', {
        success: true,
        message: 'Payment successful',
        code: paymentIntent.status
      });
    }
  }

  async handlePaymentFailure(paymentIntent) {
    const payment = await Payment.findOne({ paymentIntentId: paymentIntent.id });
    if (payment) {
      await payment.updateStatus('failed', {
        success: false,
        message: 'Payment failed',
        code: paymentIntent.status
      });
    }
  }

  async handleInvoicePaymentSuccess(invoice) {
    // Handle subscription payment success
    console.log('Invoice payment succeeded:', invoice.id);
  }

  async handleInvoicePaymentFailure(invoice) {
    // Handle subscription payment failure
    console.log('Invoice payment failed:', invoice.id);
  }
}

module.exports = new PaymentService();
