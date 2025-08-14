const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  make: {
    type: String,
    required: [true, 'Car make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Car model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Car year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  type: {
    type: String,
    enum: ['sedan', 'suv', 'hatchback', 'convertible', 'luxury', 'sports', 'electric', 'hybrid'],
    required: [true, 'Car type is required']
  },
  transmission: {
    type: String,
    enum: ['automatic', 'manual'],
    required: [true, 'Transmission type is required']
  },
  fuelType: {
    type: String,
    enum: ['gasoline', 'diesel', 'electric', 'hybrid', 'hydrogen'],
    required: [true, 'Fuel type is required']
  },
  seats: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [2, 'Car must have at least 2 seats'],
    max: [15, 'Car cannot have more than 15 seats']
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Price per day is required'],
    min: [0, 'Price cannot be negative']
  },
  pricePerHour: {
    type: Number,
    min: [0, 'Price cannot be negative']
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required'],
    min: [0, 'Mileage cannot be negative']
  },
  licensePlate: {
    type: String,
    required: [true, 'License plate is required'],
    unique: true,
    trim: true
  },
  color: {
    type: String,
    required: [true, 'Car color is required'],
    trim: true
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  features: [{
    name: String,
    description: String,
    icon: String
  }],
  location: {
    address: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    availableFrom: Date,
    availableUntil: Date,
    maintenanceUntil: Date
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  insurance: {
    provider: String,
    policyNumber: String,
    expiryDate: Date,
    coverage: {
      type: String,
      enum: ['basic', 'comprehensive', 'full'],
      default: 'basic'
    }
  },
  documents: {
    registration: {
      number: String,
      expiryDate: Date
    },
    inspection: {
      lastDate: Date,
      nextDate: Date,
      status: {
        type: String,
        enum: ['valid', 'expired', 'pending'],
        default: 'valid'
      }
    }
  },
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  tags: [String],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
carSchema.index({ make: 1, model: 1 });
carSchema.index({ type: 1 });
carSchema.index({ 'availability.isAvailable': 1 });
carSchema.index({ pricePerDay: 1 });
carSchema.index({ location: '2dsphere' });

// Virtual for full car name
carSchema.virtual('fullName').get(function() {
  return `${this.year} ${this.make} ${this.model}`;
});

// Virtual for primary image
carSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images[0] ? this.images[0].url : null);
});

// Ensure virtual fields are serialized
carSchema.set('toJSON', { virtuals: true });

// Method to check if car is available for given dates
carSchema.methods.isAvailableForDates = function(startDate, endDate) {
  if (!this.availability.isAvailable) return false;
  
  if (this.availability.maintenanceUntil && this.availability.maintenanceUntil > startDate) {
    return false;
  }
  
  return true;
};

// Method to update average rating
carSchema.methods.updateAverageRating = function(newRating) {
  const totalRating = this.ratings.average * this.ratings.count + newRating;
  this.ratings.count += 1;
  this.ratings.average = totalRating / this.ratings.count;
  return this.save();
};

module.exports = mongoose.model('Car', carSchema);
