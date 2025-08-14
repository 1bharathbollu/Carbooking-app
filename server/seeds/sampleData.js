const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Car = require('../models/Car');
const User = require('../models/User');
require('dotenv').config({ path: '../config.env' });

const sampleCars = [
  {
    make: 'Toyota',
    model: 'Camry',
    year: 2022,
    type: 'sedan',
    transmission: 'automatic',
    fuelType: 'gasoline',
    seats: 5,
    pricePerDay: 45,
    pricePerHour: 8,
    mileage: 15000,
    licensePlate: 'ABC123',
    color: 'Silver',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=500',
        alt: 'Toyota Camry',
        isPrimary: true
      }
    ],
    features: [
      { name: 'Bluetooth', description: 'Wireless audio streaming', icon: '🎵' },
      { name: 'Backup Camera', description: 'Rear view camera', icon: '📷' },
      { name: 'Cruise Control', description: 'Automatic speed control', icon: '⚡' }
    ],
    location: {
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      coordinates: {
        latitude: 40.7128,
        longitude: -74.0060
      }
    },
    availability: {
      isAvailable: true
    },
    condition: 'excellent',
    description: 'Reliable and comfortable sedan perfect for city driving and road trips.',
    tags: ['reliable', 'comfortable', 'fuel-efficient']
  },
  {
    make: 'Honda',
    model: 'CR-V',
    year: 2021,
    type: 'suv',
    transmission: 'automatic',
    fuelType: 'gasoline',
    seats: 5,
    pricePerDay: 55,
    pricePerHour: 10,
    mileage: 22000,
    licensePlate: 'XYZ789',
    color: 'Blue',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500',
        alt: 'Honda CR-V',
        isPrimary: true
      }
    ],
    features: [
      { name: 'AWD', description: 'All-wheel drive', icon: '🚗' },
      { name: 'Apple CarPlay', description: 'iPhone integration', icon: '📱' },
      { name: 'Heated Seats', description: 'Front seat heating', icon: '🔥' }
    ],
    location: {
      address: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      coordinates: {
        latitude: 34.0522,
        longitude: -118.2437
      }
    },
    availability: {
      isAvailable: true
    },
    condition: 'good',
    description: 'Spacious SUV with excellent safety ratings and great fuel economy.',
    tags: ['spacious', 'safe', 'family-friendly']
  },
  {
    make: 'Tesla',
    model: 'Model 3',
    year: 2023,
    type: 'electric',
    transmission: 'automatic',
    fuelType: 'electric',
    seats: 5,
    pricePerDay: 85,
    pricePerHour: 15,
    mileage: 8000,
    licensePlate: 'TES001',
    color: 'White',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500',
        alt: 'Tesla Model 3',
        isPrimary: true
      }
    ],
    features: [
      { name: 'Autopilot', description: 'Advanced driver assistance', icon: '🤖' },
      { name: 'Supercharging', description: 'Fast charging capability', icon: '⚡' },
      { name: 'Glass Roof', description: 'Panoramic glass roof', icon: '🌅' }
    ],
    location: {
      address: '789 Tech Blvd',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      coordinates: {
        latitude: 37.7749,
        longitude: -122.4194
      }
    },
    availability: {
      isAvailable: true
    },
    condition: 'excellent',
    description: 'Premium electric vehicle with cutting-edge technology and impressive performance.',
    tags: ['electric', 'premium', 'tech-forward']
  },
  {
    make: 'BMW',
    model: 'X5',
    year: 2022,
    type: 'luxury',
    transmission: 'automatic',
    fuelType: 'gasoline',
    seats: 7,
    pricePerDay: 120,
    pricePerHour: 20,
    mileage: 18000,
    licensePlate: 'BMW456',
    color: 'Black',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500',
        alt: 'BMW X5',
        isPrimary: true
      }
    ],
    features: [
      { name: 'Leather Interior', description: 'Premium leather seats', icon: '🪑' },
      { name: 'Navigation', description: 'Built-in GPS navigation', icon: '🗺️' },
      { name: 'Parking Sensors', description: '360-degree parking assistance', icon: '🅿️' }
    ],
    location: {
      address: '321 Luxury Lane',
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
      coordinates: {
        latitude: 25.7617,
        longitude: -80.1918
      }
    },
    availability: {
      isAvailable: true
    },
    condition: 'excellent',
    description: 'Luxury SUV with premium features and exceptional driving dynamics.',
    tags: ['luxury', 'premium', 'performance']
  },
  {
    make: 'Ford',
    model: 'Mustang',
    year: 2021,
    type: 'sports',
    transmission: 'manual',
    fuelType: 'gasoline',
    seats: 4,
    pricePerDay: 95,
    pricePerHour: 18,
    mileage: 12000,
    licensePlate: 'MUS789',
    color: 'Red',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1582639510494-c80b5de9f148?w=500',
        alt: 'Ford Mustang',
        isPrimary: true
      }
    ],
    features: [
      { name: 'V8 Engine', description: 'Powerful V8 engine', icon: '🏎️' },
      { name: 'Sport Mode', description: 'Enhanced performance mode', icon: '⚡' },
      { name: 'Convertible', description: 'Retractable soft top', icon: '🌤️' }
    ],
    location: {
      address: '654 Speed Way',
      city: 'Las Vegas',
      state: 'NV',
      zipCode: '89101',
      coordinates: {
        latitude: 36.1699,
        longitude: -115.1398
      }
    },
    availability: {
      isAvailable: true
    },
    condition: 'good',
    description: 'Iconic American muscle car with thrilling performance and classic styling.',
    tags: ['sports', 'muscle', 'performance']
  }
];

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@carbooking.com',
    password: 'admin123',
    phone: '+1234567890',
    role: 'admin',
    isVerified: true,
    address: {
      street: '123 Admin St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    }
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    phone: '+1987654321',
    role: 'user',
    isVerified: true,
    address: {
      street: '456 User Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'USA'
    },
    licenseNumber: 'DL123456789'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing data
    await Car.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`Created user: ${user.name} (${user.email})`);
    }

    // Create cars
    const createdCars = [];
    for (const carData of sampleCars) {
      const car = await Car.create(carData);
      createdCars.push(car);
      console.log(`Created car: ${car.year} ${car.make} ${car.model}`);
    }

    console.log('\nDatabase seeded successfully!');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${createdCars.length} cars`);
    
    // Display admin credentials
    const adminUser = createdUsers.find(user => user.role === 'admin');
    if (adminUser) {
      console.log('\nAdmin credentials:');
      console.log(`Email: ${adminUser.email}`);
      console.log(`Password: admin123`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleCars, sampleUsers };
