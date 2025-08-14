import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaShieldAlt, FaClock, FaMapMarkerAlt, FaStar, FaArrowRight, FaCheckCircle } from 'react-icons/fa';

function HomePage() {
  const [featuredCars, setFeaturedCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('https://myfakeapi.com/api/cars/')
      .then(res => res.json())
      .then(data => {
        const carsWithImages = data.cars.slice(0, 6).map(car => ({
          ...car,
          image: `https://source.unsplash.com/400x300/?${car.car}+${car.car_model}`,
          rating: (Math.random() * 2 + 3).toFixed(1),
          reviews: Math.floor(Math.random() * 500) + 50
        }));
        setFeaturedCars(carsWithImages);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const services = [
    {
      icon: FaCar,
      title: 'Wide Selection',
      description: 'Choose from hundreds of vehicles including economy, luxury, and specialty cars.'
    },
    {
      icon: FaShieldAlt,
      title: 'Full Insurance',
      description: 'Comprehensive coverage included with every rental for your peace of mind.'
    },
    {
      icon: FaClock,
      title: '24/7 Support',
      description: 'Round-the-clock customer service and roadside assistance available.'
    },
    {
      icon: FaMapMarkerAlt,
      title: 'Multiple Locations',
      description: 'Pick up and drop off at any of our convenient locations nationwide.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Business Traveler',
      content: 'Excellent service! The car was in perfect condition and the pickup process was seamless.',
      rating: 5,
      avatar: 'https://source.unsplash.com/100x100/?woman'
    },
    {
      name: 'Mike Chen',
      role: 'Family Vacation',
      content: 'Great experience with the family SUV. Clean, comfortable, and reliable for our road trip.',
      rating: 5,
      avatar: 'https://source.unsplash.com/100x100/?man'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Weekend Getaway',
      content: 'Perfect for our weekend trip! The booking process was easy and the car exceeded expectations.',
      rating: 5,
      avatar: 'https://source.unsplash.com/100x100/?girl'
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Happy Customers' },
    { number: '500+', label: 'Vehicle Fleet' },
    { number: '50+', label: 'Locations' },
    { number: '24/7', label: 'Support' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-600 to-purple-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative container mx-auto px-4 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Your Journey Starts Here
              </h1>
              <p className="text-xl mb-8 opacity-90">
                Discover the perfect car for your next adventure. From economy to luxury, 
                we have the right vehicle for every occasion.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/cars"
                  className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-center"
                >
                  Browse Cars
                </Link>
                <button className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                  Learn More
                </button>
              </div>
            </div>
            <div className="hidden lg:block">
              <img
                src="https://source.unsplash.com/600x400/?luxury-car"
                alt="Luxury Car"
                className="rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Why Choose Us
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide exceptional service and quality vehicles to make your journey memorable.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="text-2xl text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{service.title}</h3>
                  <p className="text-gray-600">{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Featured Cars Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Featured Cars
            </h2>
            <p className="text-xl text-gray-600">
              Discover our most popular vehicles
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCars.map(car => (
              <div key={car.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-48">
                  <img
                    src={car.image}
                    alt={`${car.car} ${car.car_model}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      car.availability ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                      {car.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <div className="flex items-center bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                      <FaStar className="text-yellow-400 mr-1" />
                      <span className="text-sm">{car.rating}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-800">{car.car}</h3>
                    <span className="text-2xl font-bold text-blue-600">{car.price}</span>
                  </div>
                  <p className="text-gray-600 mb-4">{car.car_model} • {car.car_model_year}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{car.reviews} reviews</span>
                    <Link
                      to={`/book?car=${car.id}`}
                      className="flex items-center text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Book Now
                      <FaArrowRight className="ml-2" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link
              to="/cars"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center"
            >
              View All Cars
              <FaArrowRight className="ml-2" />
            </Link>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Don't just take our word for it
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-800">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex items-center mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 italic">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Book your perfect car today and enjoy a seamless rental experience.
          </p>
          <Link
            to="/cars"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
          >
            Get Started Now
            <FaArrowRight className="ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
