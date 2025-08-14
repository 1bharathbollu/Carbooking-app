const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect: auth } = require('../middleware/auth');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const paymentService = require('../utils/paymentService');
const emailService = require('../utils/emailService');

// @route   POST /api/payments/create-intent
// @desc    Create payment intent
// @access  Private
router.post('/create-intent', [
  auth,
  [
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
    body('currency').optional().isIn(['usd', 'eur', 'gbp', 'cad', 'aud']).withMessage('Invalid currency'),
    body('bookingId').isMongoId().withMessage('Valid booking ID is required')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, currency = 'usd', bookingId } = req.body;

    // Verify booking exists and belongs to user
    const booking = await Booking.findOne({ _id: bookingId, user: req.user.id });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Create payment intent
    const paymentIntent = await paymentService.createPaymentIntent(amount, currency, {
      bookingId,
      userId: req.user.id
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({ message: 'Payment intent creation failed' });
  }
});

// @route   POST /api/payments/confirm
// @desc    Confirm payment
// @access  Private
router.post('/confirm', [
  auth,
  [
    body('paymentIntentId').notEmpty().withMessage('Payment intent ID is required'),
    body('bookingId').isMongoId().withMessage('Valid booking ID is required')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentIntentId, bookingId } = req.body;

    // Process payment
    const payment = await paymentService.processPayment(paymentIntentId, bookingId, req.user.id);

    // Update booking status
    await Booking.findByIdAndUpdate(bookingId, {
      status: 'confirmed',
      paymentStatus: 'paid'
    });

    // Send confirmation email
    const booking = await Booking.findById(bookingId).populate('car');
    const user = await User.findById(req.user.id);
    
    try {
      await emailService.sendPaymentConfirmation(payment, user, booking.car);
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.json({
      message: 'Payment confirmed successfully',
      payment: payment
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ message: 'Payment confirmation failed' });
  }
});

// @route   POST /api/payments/refund
// @desc    Process refund
// @access  Private
router.post('/refund', [
  auth,
  [
    body('paymentIntentId').notEmpty().withMessage('Payment intent ID is required'),
    body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
    body('reason').optional().isString().withMessage('Reason must be a string')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentIntentId, amount, reason } = req.body;

    // Verify payment belongs to user
    const payment = await Payment.findOne({ 
      paymentIntentId, 
      user: req.user.id 
    });
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Process refund
    const refund = await paymentService.refundPayment(paymentIntentId, amount, reason);

    res.json({
      message: 'Refund processed successfully',
      refund: refund
    });
  } catch (error) {
    console.error('Refund processing error:', error);
    res.status(500).json({ message: 'Refund processing failed' });
  }
});

// @route   GET /api/payments/history
// @desc    Get user payment history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ user: req.user.id })
      .populate('booking', 'startDate endDate pickupLocation dropoffLocation')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Payment.countDocuments({ user: req.user.id });

    res.json({
      payments,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ message: 'Failed to fetch payment history' });
  }
});

// @route   GET /api/payments/:id
// @desc    Get payment details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const payment = await Payment.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    }).populate('booking', 'startDate endDate pickupLocation dropoffLocation');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Payment details error:', error);
    res.status(500).json({ message: 'Failed to fetch payment details' });
  }
});

// @route   POST /api/payments/setup-customer
// @desc    Setup Stripe customer
// @access  Private
router.post('/setup-customer', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Create Stripe customer
    const customer = await paymentService.createCustomer(user);
    
    // Update user with Stripe customer ID
    await User.findByIdAndUpdate(req.user.id, {
      stripeCustomerId: customer.id
    });

    res.json({
      message: 'Customer setup successful',
      customerId: customer.id
    });
  } catch (error) {
    console.error('Customer setup error:', error);
    res.status(500).json({ message: 'Customer setup failed' });
  }
});

// @route   POST /api/payments/setup-intent
// @desc    Create setup intent for saving payment methods
// @access  Private
router.post('/setup-intent', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.stripeCustomerId) {
      return res.status(400).json({ message: 'Customer not setup. Please setup customer first.' });
    }

    const setupIntent = await paymentService.createSetupIntent(user.stripeCustomerId);

    res.json({
      clientSecret: setupIntent.client_secret,
      setupIntentId: setupIntent.id
    });
  } catch (error) {
    console.error('Setup intent error:', error);
    res.status(500).json({ message: 'Setup intent creation failed' });
  }
});

// @route   GET /api/payments/methods
// @desc    Get user's saved payment methods
// @access  Private
router.get('/methods', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.stripeCustomerId) {
      return res.json({ methods: [] });
    }

    const paymentMethods = await paymentService.getPaymentMethods(user.stripeCustomerId);

    res.json({ methods: paymentMethods });
  } catch (error) {
    console.error('Payment methods error:', error);
    res.status(500).json({ message: 'Failed to fetch payment methods' });
  }
});

// @route   DELETE /api/payments/methods/:id
// @desc    Delete saved payment method
// @access  Private
router.delete('/methods/:id', auth, async (req, res) => {
  try {
    await paymentService.deletePaymentMethod(req.params.id);

    res.json({ message: 'Payment method deleted successfully' });
  } catch (error) {
    console.error('Payment method deletion error:', error);
    res.status(500).json({ message: 'Failed to delete payment method' });
  }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhooks
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await paymentService.handleWebhook(event);
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handling failed:', error);
    res.status(500).json({ message: 'Webhook handling failed' });
  }
});

module.exports = router;
