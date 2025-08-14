# Car Booking Application

A full-stack car booking application built with React, Node.js, Express, and MongoDB. Users can register, browse available cars, make bookings, and manage their reservations.

## Features

### User Features
- **User Authentication**: Register, login, and profile management
- **Car Browsing**: View available cars with detailed information and filtering
- **Booking Management**: Create, view, and cancel bookings
- **Real-time Availability**: Check car availability for specific dates
- **Booking History**: View all past and current bookings
- **Reviews & Ratings**: Rate and review completed bookings

### Admin Features
- **Car Management**: Add, edit, and remove cars from inventory
- **Booking Management**: View and manage all user bookings
- **Availability Control**: Set car availability and maintenance schedules

### Technical Features
- **JWT Authentication**: Secure user authentication with JSON Web Tokens
- **Password Hashing**: Secure password storage with bcrypt
- **Input Validation**: Comprehensive form validation on both client and server
- **Error Handling**: Proper error handling and user feedback
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- **Real-time Updates**: Live availability checking and booking status updates

## Tech Stack

### Frontend
- **React 17**: User interface framework
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication
- **Tailwind CSS**: Utility-first CSS framework

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Token authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **cors**: Cross-origin resource sharing
- **helmet**: Security middleware

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd car-booking-app-1
```

### 2. Install Dependencies

Install both client and server dependencies:

```bash
# Install client dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 3. Environment Configuration

Create environment files for the server:

```bash
# In the server directory
cd server
```

Create a `.env` file in the server directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/car-booking-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

**Note**: Replace `your-super-secret-jwt-key-change-this-in-production` with a strong secret key for production.

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The application will automatically create the database

#### Option B: MongoDB Atlas
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Replace the `MONGODB_URI` in your `.env` file

### 5. Seed the Database

Populate the database with sample data:

```bash
cd server
npm run seed
```

This will create:
- Sample cars (Toyota Camry, Honda CR-V, Tesla Model 3, BMW X5, Ford Mustang)
- Admin user (email: `admin@carbooking.com`, password: `admin123`)
- Regular user (email: `john@example.com`, password: `password123`)

### 6. Start the Application

#### Development Mode (Recommended)
Run both client and server concurrently:

```bash
npm run dev
```

This will start:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

#### Production Mode
Build and run the application:

```bash
# Build the React app
npm run build

# Start the server
cd server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `DELETE /api/auth/profile` - Delete account

### Cars
- `GET /api/cars` - Get all available cars
- `GET /api/cars/:id` - Get car by ID
- `GET /api/cars/:id/availability` - Check car availability
- `GET /api/cars/types/all` - Get car types and filters
- `POST /api/cars` - Create new car (admin only)
- `PUT /api/cars/:id` - Update car (admin only)
- `DELETE /api/cars/:id` - Delete car (admin only)

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - Get user's bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id/status` - Update booking status
- `POST /api/bookings/:id/review` - Add rating and review
- `GET /api/bookings/admin/all` - Get all bookings (admin only)

## Usage

### For Users

1. **Register/Login**: Create an account or sign in
2. **Browse Cars**: View available cars with filters
3. **Select Car**: Choose a car and check availability
4. **Make Booking**: Fill in booking details and confirm
5. **Manage Bookings**: View, cancel, or review bookings

### For Admins

1. **Login**: Use admin credentials (`admin@carbooking.com` / `admin123`)
2. **Manage Cars**: Add, edit, or remove cars from inventory
3. **View Bookings**: Monitor all user bookings
4. **Control Availability**: Set maintenance schedules and availability

## Project Structure

```
car-booking-app-1/
├── public/                 # Static files
├── src/                    # React frontend
│   ├── api/               # API service files
│   ├── components/        # React components
│   ├── styles/           # CSS files
│   └── App.jsx           # Main app component
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── seeds/            # Database seeders
│   └── index.js          # Server entry point
├── package.json          # Client dependencies
└── README.md            # This file
```

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt password encryption
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured CORS for security
- **Rate Limiting**: API rate limiting to prevent abuse
- **Helmet Security**: Security headers middleware
- **Environment Variables**: Sensitive data stored in environment variables

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:

1. Check the console for error messages
2. Ensure MongoDB is running
3. Verify all environment variables are set correctly
4. Check that all dependencies are installed

## Future Enhancements

- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Real-time chat support
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Social media integration