# CarRental Backend API

A comprehensive, production-ready backend API for a car rental application built with Node.js, Express, and MongoDB.

## 🚀 Features

### Core Features
- **User Authentication & Authorization** - JWT-based authentication with role-based access control
- **Car Management** - CRUD operations for car inventory with advanced filtering and search
- **Booking System** - Complete booking lifecycle with status management
- **Payment Processing** - Stripe integration for secure payment processing
- **Review System** - User reviews and ratings with moderation
- **Email Notifications** - Automated email notifications for bookings and payments

### Advanced Features
- **Real-time Availability** - Dynamic car availability checking
- **Advanced Search & Filtering** - Multi-criteria car search
- **Payment History** - Complete payment tracking and refund processing
- **Review Moderation** - Admin tools for review management
- **Rate Limiting** - API rate limiting for security
- **File Upload** - Cloudinary integration for image uploads
- **Caching** - Redis caching for improved performance
- **Scheduled Tasks** - Automated tasks with cron jobs

## 🛠️ Tech Stack

- **Runtime**: Node.js (v16+)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Payment**: Stripe
- **Email**: Nodemailer
- **File Upload**: Cloudinary
- **Caching**: Redis
- **Validation**: Express-validator & Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Morgan
- **Testing**: Jest & Supertest

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Redis (optional, for caching)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd car-booking-app-1/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp config.env.example config.env
   ```
   
   Update the `config.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/car-booking-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   
   # Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   
   # Payment Gateway (Stripe)
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   
   # File Upload (Cloudinary)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   
   # Redis (for caching)
   REDIS_URL=redis://localhost:6379
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   
   # Security
   BCRYPT_ROUNDS=12
   SESSION_SECRET=your-session-secret-key
   
   # API Keys
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   SENDGRID_API_KEY=your_sendgrid_api_key
   ```

4. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Car Endpoints

#### Get All Cars
```http
GET /cars?type=suv&minPrice=50&maxPrice=200&available=true
Authorization: Bearer <token>
```

#### Get Car Details
```http
GET /cars/:id
Authorization: Bearer <token>
```

### Booking Endpoints

#### Create Booking
```http
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "carId": "car_id_here",
  "startDate": "2024-01-15T10:00:00Z",
  "endDate": "2024-01-17T10:00:00Z",
  "pickupLocation": "Airport Terminal 1",
  "dropoffLocation": "Downtown Office",
  "additionalServices": ["insurance", "gps"]
}
```

### Payment Endpoints

#### Create Payment Intent
```http
POST /payments/create-intent
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 150.00,
  "currency": "usd",
  "bookingId": "booking_id_here"
}
```

### Review Endpoints

#### Create Review
```http
POST /reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "carId": "car_id_here",
  "bookingId": "booking_id_here",
  "rating": 5,
  "title": "Excellent experience!",
  "comment": "The car was in perfect condition and the service was outstanding."
}
```

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  licenseNumber: String,
  isVerified: Boolean,
  role: String (enum: ['user', 'admin']),
  profileImage: String,
  preferences: {
    favoriteCarTypes: [String],
    preferredPaymentMethod: String
  }
}
```

### Car Model
```javascript
{
  make: String,
  model: String,
  year: Number,
  type: String (enum: ['sedan', 'suv', 'hatchback', 'convertible', 'luxury', 'sports', 'electric', 'hybrid']),
  transmission: String (enum: ['automatic', 'manual']),
  fuelType: String (enum: ['gasoline', 'diesel', 'electric', 'hybrid', 'hydrogen']),
  seats: Number,
  pricePerDay: Number,
  mileage: Number,
  licensePlate: String (unique),
  color: String,
  images: [{
    url: String,
    alt: String,
    isPrimary: Boolean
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
    isAvailable: Boolean,
    availableFrom: Date,
    availableUntil: Date,
    maintenanceUntil: Date
  },
  ratings: {
    average: Number,
    count: Number
  }
}
```

### Booking Model
```javascript
{
  user: ObjectId (ref: 'User'),
  car: ObjectId (ref: 'Car'),
  startDate: Date,
  endDate: Date,
  pickupLocation: String,
  dropoffLocation: String,
  totalPrice: Number,
  status: String (enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled']),
  paymentStatus: String (enum: ['pending', 'paid', 'failed', 'refunded']),
  paymentMethod: String,
  additionalServices: [{
    name: String,
    price: Number,
    description: String
  }],
  driverLicense: {
    number: String,
    expiryDate: Date,
    issuingCountry: String
  },
  insurance: String (enum: ['basic', 'premium', 'full_coverage'])
}
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt with configurable rounds
- **Rate Limiting** - Prevent API abuse
- **CORS Protection** - Cross-origin resource sharing control
- **Helmet Security** - Various HTTP headers for security
- **Input Validation** - Comprehensive request validation
- **SQL Injection Protection** - Mongoose ODM protection
- **XSS Protection** - Content Security Policy headers

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- auth.test.js
```

## 📊 Monitoring & Health Checks

### Health Check Endpoint
```http
GET /api/health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-10T10:30:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "database": "connected",
  "memory": {
    "rss": 123456789,
    "heapTotal": 987654321,
    "heapUsed": 123456789,
    "external": 12345
  },
  "version": "1.0.0"
}
```

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/car-booking-app
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://yourdomain.com
```

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📝 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@carrental.com or create an issue in the repository.

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete CRUD operations for cars, bookings, and users
- Payment processing with Stripe
- Review and rating system
- Email notifications
- Advanced search and filtering
- Security features and rate limiting
