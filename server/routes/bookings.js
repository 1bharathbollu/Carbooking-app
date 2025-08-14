const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
router.post('/', protect, [
  body('carId')
    .isMongoId()
    .withMessage('Valid car ID is required'),
  body('startDate')
    .isISO8601()
    .withMessage('Valid start date is required'),
  body('endDate')
    .isISO8601()
    .withMessage('Valid end date is required'),
  body('pickupLocation')
    .trim()
    .notEmpty()
    .withMessage('Pickup location is required'),
  body('dropoffLocation')
    .trim()
    .notEmpty()
    .withMessage('Dropoff location is required'),
  body('paymentMethod')
    .isIn(['credit_card', 'debit_card', 'paypal', 'cash'])
    .withMessage('Valid payment method is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const {
      carId,
      startDate,
      endDate,
      pickupLocation,
      dropoffLocation,
      paymentMethod,
      additionalServices,
      specialRequests,
      driverLicense,
      insurance
    } = req.body;

    // Check if car exists and is available
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!car.availability.isAvailable) {
      return res.status(400).json({ message: 'Car is not available' });
    }

    // Check if car is available for the requested dates
    const conflictingBookings = await Booking.find({
      car: carId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          startDate: { $lte: new Date(endDate) },
          endDate: { $gte: new Date(startDate) }
        }
      ]
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({ message: 'Car is not available for the selected dates' });
    }

    // Calculate total price
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    let totalPrice = car.pricePerDay * days;

    // Add additional services cost
    if (additionalServices && additionalServices.length > 0) {
      additionalServices.forEach(service => {
        totalPrice += service.price || 0;
      });
    }

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      car: carId,
      startDate,
      endDate,
      pickupLocation,
      dropoffLocation,
      totalPrice,
      paymentMethod,
      additionalServices,
      specialRequests,
      driverLicense,
      insurance
    });

    // Populate car and user details
    await booking.populate('car', 'make model year images pricePerDay');
    await booking.populate('user', 'name email phone');

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's bookings
// @route   GET /api/bookings
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { user: req.user._id };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('car', 'make model year images pricePerDay')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car', 'make model year images pricePerDay licensePlate color')
      .populate('user', 'name email phone address');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to access this booking' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private
router.put('/:id/status', protect, [
  body('status')
    .isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled'])
    .withMessage('Valid status is required'),
  body('cancellationReason')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Cancellation reason is required when cancelling')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { status, cancellationReason } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    // Validate status transition
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['active', 'cancelled'],
      active: ['completed'],
      completed: [],
      cancelled: []
    };

    if (!validTransitions[booking.status].includes(status)) {
      return res.status(400).json({ message: 'Invalid status transition' });
    }

    // Check if booking can be cancelled
    if (status === 'cancelled' && !booking.canBeCancelled() && req.user.role !== 'admin') {
      return res.status(400).json({ message: 'Booking cannot be cancelled within 24 hours of start time' });
    }

    booking.status = status;
    if (status === 'cancelled' && cancellationReason) {
      booking.cancellationReason = cancellationReason;
    }

    const updatedBooking = await booking.save();
    await updatedBooking.populate('car', 'make model year images pricePerDay');
    await updatedBooking.populate('user', 'name email phone');

    res.json(updatedBooking);
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Add rating and review to completed booking
// @route   POST /api/bookings/:id/review
// @access  Private
router.post('/:id/review', protect, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('review')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Review cannot exceed 1000 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { rating, review } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to review this booking' });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed bookings' });
    }

    // Check if already reviewed
    if (booking.rating) {
      return res.status(400).json({ message: 'Booking has already been reviewed' });
    }

    booking.rating = rating;
    booking.review = review;

    const updatedBooking = await booking.save();

    // Update car's average rating
    await Car.findByIdAndUpdate(booking.car, {
      $inc: { 'ratings.count': 1 },
      $set: {
        'ratings.average': (booking.car.ratings.average * booking.car.ratings.count + rating) / (booking.car.ratings.count + 1)
      }
    });

    await updatedBooking.populate('car', 'make model year images pricePerDay');
    await updatedBooking.populate('user', 'name email phone');

    res.json(updatedBooking);
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all bookings (admin only)
// @route   GET /api/bookings/admin/all
// @access  Private/Admin
router.get('/admin/all', protect, admin, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('car', 'make model year licensePlate')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
