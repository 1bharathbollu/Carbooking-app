const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect: auth } = require('../middleware/auth');
const Review = require('../models/Review');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', [
  auth,
  [
    body('carId').isMongoId().withMessage('Valid car ID is required'),
    body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
    body('comment').isLength({ min: 10, max: 1000 }).withMessage('Comment must be between 10 and 1000 characters')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { carId, bookingId, rating, title, comment, categories } = req.body;

    // Verify booking exists and belongs to user
    const booking = await Booking.findOne({ 
      _id: bookingId, 
      user: req.user.id,
      status: 'completed'
    });

    if (!booking) {
      return res.status(404).json({ message: 'Completed booking not found' });
    }

    // Check if review already exists for this booking
    const existingReview = await Review.findOne({ booking: bookingId });
    if (existingReview) {
      return res.status(400).json({ message: 'Review already exists for this booking' });
    }

    // Create review
    const review = await Review.create({
      user: req.user.id,
      car: carId,
      booking: bookingId,
      rating,
      title,
      comment,
      categories
    });

    // Update car's average rating
    const car = await Car.findById(carId);
    if (car) {
      await car.updateAverageRating(rating);
    }

    // Populate user info for response
    await review.populate('user', 'name profileImage');

    res.status(201).json({
      message: 'Review created successfully',
      review
    });
  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({ message: 'Review creation failed' });
  }
});

// @route   GET /api/reviews/car/:carId
// @desc    Get reviews for a specific car
// @access  Public
router.get('/car/:carId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const filter = { car: req.params.carId, status: 'approved' };

    // Add rating filter if provided
    if (req.query.rating) {
      filter.rating = parseInt(req.query.rating);
    }

    const reviews = await Review.find(filter)
      .populate('user', 'name profileImage')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments(filter);

    // Get rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { car: req.params.carId, status: 'approved' } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } }
    ]);

    res.json({
      reviews,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      },
      ratingDistribution
    });
  } catch (error) {
    console.error('Reviews fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// @route   GET /api/reviews/user
// @desc    Get user's reviews
// @access  Private
router.get('/user', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ user: req.user.id })
      .populate('car', 'make model year images')
      .populate('booking', 'startDate endDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ user: req.user.id });

    res.json({
      reviews,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('User reviews fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch user reviews' });
  }
});

// @route   GET /api/reviews/:id
// @desc    Get specific review
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user', 'name profileImage')
      .populate('car', 'make model year')
      .populate('booking', 'startDate endDate');

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json(review);
  } catch (error) {
    console.error('Review fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch review' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private
router.put('/:id', [
  auth,
  [
    body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').optional().isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
    body('comment').optional().isLength({ min: 10, max: 1000 }).withMessage('Comment must be between 10 and 1000 characters')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const review = await Review.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Update review
    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'name profileImage');

    // If rating changed, update car's average rating
    if (req.body.rating && req.body.rating !== review.rating) {
      const car = await Car.findById(review.car);
      if (car) {
        // Recalculate average rating
        const allReviews = await Review.find({ car: review.car, status: 'approved' });
        const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
        car.ratings.average = totalRating / allReviews.length;
        car.ratings.count = allReviews.length;
        await car.save();
      }
    }

    res.json({
      message: 'Review updated successfully',
      review: updatedReview
    });
  } catch (error) {
    console.error('Review update error:', error);
    res.status(500).json({ message: 'Review update failed' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await Review.findByIdAndDelete(req.params.id);

    // Update car's average rating
    const car = await Car.findById(review.car);
    if (car) {
      const remainingReviews = await Review.find({ car: review.car, status: 'approved' });
      if (remainingReviews.length > 0) {
        const totalRating = remainingReviews.reduce((sum, r) => sum + r.rating, 0);
        car.ratings.average = totalRating / remainingReviews.length;
        car.ratings.count = remainingReviews.length;
      } else {
        car.ratings.average = 0;
        car.ratings.count = 0;
      }
      await car.save();
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Review deletion error:', error);
    res.status(500).json({ message: 'Review deletion failed' });
  }
});

// @route   POST /api/reviews/:id/helpful
// @desc    Mark review as helpful
// @access  Private
router.post('/:id/helpful', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await review.markHelpful();

    res.json({ message: 'Review marked as helpful' });
  } catch (error) {
    console.error('Mark helpful error:', error);
    res.status(500).json({ message: 'Failed to mark review as helpful' });
  }
});

// @route   POST /api/reviews/:id/report
// @desc    Report review
// @access  Private
router.post('/:id/report', [
  auth,
  [
    body('reason').isLength({ min: 10, max: 500 }).withMessage('Reason must be between 10 and 500 characters')
  ]
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    await review.report();

    res.json({ message: 'Review reported successfully' });
  } catch (error) {
    console.error('Report review error:', error);
    res.status(500).json({ message: 'Failed to report review' });
  }
});

// @route   GET /api/reviews/stats/car/:carId
// @desc    Get review statistics for a car
// @access  Public
router.get('/stats/car/:carId', async (req, res) => {
  try {
    const stats = await Review.aggregate([
      { $match: { car: req.params.carId, status: 'approved' } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          ratingDistribution: {
            $push: '$rating'
          }
        }
      }
    ]);

    if (stats.length === 0) {
      return res.json({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: {}
      });
    }

    const stat = stats[0];
    const ratingDistribution = {};
    
    // Calculate rating distribution
    stat.ratingDistribution.forEach(rating => {
      ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
    });

    res.json({
      averageRating: Math.round(stat.averageRating * 10) / 10,
      totalReviews: stat.totalReviews,
      ratingDistribution
    });
  } catch (error) {
    console.error('Review stats error:', error);
    res.status(500).json({ message: 'Failed to fetch review statistics' });
  }
});

module.exports = router;
