const express = require('express');
const { body, validationResult } = require('express-validator');
const Car = require('../models/Car');
const Booking = require('../models/Booking');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all available cars
// @route   GET /api/cars
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      type,
      transmission,
      fuelType,
      minPrice,
      maxPrice,
      minSeats,
      maxSeats,
      startDate,
      endDate,
      location,
      page = 1,
      limit = 12,
      sortBy = 'pricePerDay',
      sortOrder = 'asc'
    } = req.query;

    // Build query
    const query = { isActive: true, 'availability.isAvailable': true };

    if (type) query.type = type;
    if (transmission) query.transmission = transmission;
    if (fuelType) query.fuelType = fuelType;
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerDay.$lte = parseFloat(maxPrice);
    }
    if (minSeats || maxSeats) {
      query.seats = {};
      if (minSeats) query.seats.$gte = parseInt(minSeats);
      if (maxSeats) query.seats.$lte = parseInt(maxSeats);
    }

    // Check availability for specific dates
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      // Find cars that have conflicting bookings
      const conflictingBookings = await Booking.find({
        status: { $in: ['pending', 'confirmed', 'active'] },
        $or: [
          {
            startDate: { $lte: end },
            endDate: { $gte: start }
          }
        ]
      });

      const conflictingCarIds = conflictingBookings.map(booking => booking.car);
      query._id = { $nin: conflictingCarIds };
    }

    // Location-based search (if coordinates provided)
    if (location && location.coordinates) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(location.coordinates.longitude), parseFloat(location.coordinates.latitude)]
          },
          $maxDistance: 50000 // 50km radius
        }
      };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const cars = await Car.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Car.countDocuments(query);

    res.json({
      cars,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      filters: {
        type,
        transmission,
        fuelType,
        minPrice,
        maxPrice,
        minSeats,
        maxSeats,
        startDate,
        endDate
      }
    });
  } catch (error) {
    console.error('Get cars error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get car by ID
// @route   GET /api/cars/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!car.isActive) {
      return res.status(404).json({ message: 'Car not available' });
    }

    res.json(car);
  } catch (error) {
    console.error('Get car error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Check car availability for specific dates
// @route   GET /api/cars/:id/availability
// @access  Public
router.get('/:id/availability', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Check for conflicting bookings
    const conflictingBookings = await Booking.find({
      car: req.params.id,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          startDate: { $lte: end },
          endDate: { $gte: start }
        }
      ]
    });

    const isAvailable = conflictingBookings.length === 0 && car.availability.isAvailable;

    // Calculate total price for the period
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = car.pricePerDay * days;

    res.json({
      isAvailable,
      totalPrice,
      days,
      conflictingBookings: conflictingBookings.length,
      car: {
        id: car._id,
        make: car.make,
        model: car.model,
        year: car.year,
        pricePerDay: car.pricePerDay,
        images: car.images
      }
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get car types for filtering
// @route   GET /api/cars/types/all
// @access  Public
router.get('/types/all', async (req, res) => {
  try {
    const types = await Car.distinct('type', { isActive: true });
    const transmissions = await Car.distinct('transmission', { isActive: true });
    const fuelTypes = await Car.distinct('fuelType', { isActive: true });

    // Get price range
    const priceStats = await Car.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$pricePerDay' },
          maxPrice: { $max: '$pricePerDay' },
          avgPrice: { $avg: '$pricePerDay' }
        }
      }
    ]);

    // Get seats range
    const seatsStats = await Car.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          minSeats: { $min: '$seats' },
          maxSeats: { $max: '$seats' }
        }
      }
    ]);

    res.json({
      types,
      transmissions,
      fuelTypes,
      priceRange: priceStats[0] || { minPrice: 0, maxPrice: 0, avgPrice: 0 },
      seatsRange: seatsStats[0] || { minSeats: 2, maxSeats: 7 }
    });
  } catch (error) {
    console.error('Get car types error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create new car (admin only)
// @route   POST /api/cars
// @access  Private/Admin
router.post('/', protect, admin, [
  body('make')
    .trim()
    .notEmpty()
    .withMessage('Car make is required'),
  body('model')
    .trim()
    .notEmpty()
    .withMessage('Car model is required'),
  body('year')
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage('Valid year is required'),
  body('type')
    .isIn(['sedan', 'suv', 'hatchback', 'convertible', 'luxury', 'sports', 'electric', 'hybrid'])
    .withMessage('Valid car type is required'),
  body('transmission')
    .isIn(['automatic', 'manual'])
    .withMessage('Valid transmission type is required'),
  body('fuelType')
    .isIn(['gasoline', 'diesel', 'electric', 'hybrid', 'hydrogen'])
    .withMessage('Valid fuel type is required'),
  body('seats')
    .isInt({ min: 2, max: 15 })
    .withMessage('Valid number of seats is required'),
  body('pricePerDay')
    .isFloat({ min: 0 })
    .withMessage('Valid price per day is required'),
  body('licensePlate')
    .trim()
    .notEmpty()
    .withMessage('License plate is required'),
  body('color')
    .trim()
    .notEmpty()
    .withMessage('Car color is required')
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

    // Check if license plate already exists
    const existingCar = await Car.findOne({ licensePlate: req.body.licensePlate });
    if (existingCar) {
      return res.status(400).json({ message: 'Car with this license plate already exists' });
    }

    const car = await Car.create(req.body);
    res.status(201).json(car);
  } catch (error) {
    console.error('Create car error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update car (admin only)
// @route   PUT /api/cars/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    // Check if license plate is being changed and if it already exists
    if (req.body.licensePlate && req.body.licensePlate !== car.licensePlate) {
      const existingCar = await Car.findOne({ licensePlate: req.body.licensePlate });
      if (existingCar) {
        return res.status(400).json({ message: 'Car with this license plate already exists' });
      }
    }

    const updatedCar = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json(updatedCar);
  } catch (error) {
    console.error('Update car error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete car (admin only)
// @route   DELETE /api/cars/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    // Check if car has active bookings
    const activeBookings = await Booking.find({
      car: req.params.id,
      status: { $in: ['pending', 'confirmed', 'active'] }
    });

    if (activeBookings.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete car with active bookings',
        activeBookings: activeBookings.length
      });
    }

    await car.remove();
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    console.error('Delete car error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update car availability (admin only)
// @route   PUT /api/cars/:id/availability
// @access  Private/Admin
router.put('/:id/availability', protect, admin, [
  body('isAvailable')
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  body('maintenanceUntil')
    .optional()
    .isISO8601()
    .withMessage('Valid maintenance date is required')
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

    const { isAvailable, maintenanceUntil } = req.body;

    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    car.availability.isAvailable = isAvailable;
    if (maintenanceUntil) {
      car.availability.maintenanceUntil = maintenanceUntil;
    }

    const updatedCar = await car.save();
    res.json(updatedCar);
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
