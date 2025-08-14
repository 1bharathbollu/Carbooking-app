import React, { useEffect, useState } from 'react';
import { FaSearch, FaFilter, FaStar, FaMapMarkerAlt, FaCalendarAlt, FaUsers, FaGasPump, FaCog, FaEye } from 'react-icons/fa';
import CarDetailsModal from './CarDetailsModal';

function CarList({ setSelectedCarId }) {
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetch('https://myfakeapi.com/api/cars/')
      .then(res => res.json())
      .then(data => {
        const carsWithImages = data.cars.map(car => ({
          ...car,
          image: `https://images.unsplash.com/photo-${Math.random().toString(36).substring(2, 15)}?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=300&q=80`,
          rating: (Math.random() * 2 + 3).toFixed(1),
          reviews: Math.floor(Math.random() * 500) + 50,
          mileage: Math.floor(Math.random() * 50000) + 10000,
          fuelType: ['Gasoline', 'Diesel', 'Electric', 'Hybrid'][Math.floor(Math.random() * 4)],
          transmission: ['Automatic', 'Manual'][Math.floor(Math.random() * 2)],
          seats: Math.floor(Math.random() * 4) + 2,
          location: ['Downtown', 'Airport', 'City Center', 'Suburbs'][Math.floor(Math.random() * 4)]
        }));
        setCars(carsWithImages);
        setFilteredCars(carsWithImages);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Get unique brands for filter
  const brands = [...new Set(cars.map(car => car.car))];
  const years = [...new Set(cars.map(car => car.car_model_year))].sort((a, b) => b - a);

  // Filter and sort cars
  useEffect(() => {
    let filtered = cars.filter(car => {
      const matchesSearch = car.car.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           car.car_model.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = !selectedBrand || car.car === selectedBrand;
      const matchesYear = !selectedYear || car.car_model_year === parseInt(selectedYear);
      
      let matchesPrice = true;
      if (selectedPriceRange) {
        const price = parseFloat(car.price.replace('$', '').replace(',', ''));
        switch (selectedPriceRange) {
          case 'low':
            matchesPrice = price <= 1000;
            break;
          case 'medium':
            matchesPrice = price > 1000 && price <= 2500;
            break;
          case 'high':
            matchesPrice = price > 2500;
            break;
        }
      }

      return matchesSearch && matchesBrand && matchesYear && matchesPrice;
    });

    // Sort cars
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return parseFloat(a.price.replace('$', '').replace(',', '')) - parseFloat(b.price.replace('$', '').replace(',', ''));
        case 'price-high':
          return parseFloat(b.price.replace('$', '').replace(',', '')) - parseFloat(a.price.replace('$', '').replace(',', ''));
        case 'year':
          return b.car_model_year - a.car_model_year;
        case 'rating':
          return parseFloat(b.rating) - parseFloat(a.rating);
        default:
          return a.car.localeCompare(b.car);
      }
    });

    setFilteredCars(filtered);
  }, [cars, searchTerm, selectedBrand, selectedPriceRange, selectedYear, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedBrand('');
    setSelectedPriceRange('');
    setSelectedYear('');
    setSortBy('name');
  };

  const handleCarClick = (car) => {
    setSelectedCar(car);
    setIsModalOpen(true);
  };

  const handleBookNow = (carId) => {
    setSelectedCarId(carId);
    // Navigate to booking form
    window.location.href = `/book?car=${carId}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading amazing cars for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-center mb-4">
            Find Your Perfect Ride
          </h1>
          <p className="text-xl text-center mb-8 opacity-90">
            Choose from hundreds of vehicles for your next adventure
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for cars, brands, or models..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters and Sort */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FaFilter />
                Filters
              </button>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                <option value="name">Sort by Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="year">Year: Newest First</option>
                <option value="rating">Rating: Highest First</option>
              </select>
            </div>

            <div className="text-gray-600">
              {filteredCars.length} cars available
            </div>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="">All Brands</option>
                    {brands.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="">All Years</option>
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                  <select
                    value={selectedPriceRange}
                    onChange={(e) => setSelectedPriceRange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="">All Prices</option>
                    <option value="low">Under $1,000</option>
                    <option value="medium">$1,000 - $2,500</option>
                    <option value="high">Over $2,500</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCars.map(car => (
            <div key={car.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              {/* Car Image */}
              <div className="relative h-48 bg-gray-200">
                <img
                  src={car.image}
                  alt={`${car.car} ${car.car_model}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Car+Image';
                  }}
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

              {/* Car Details */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">{car.car}</h3>
                  <span className="text-2xl font-bold text-blue-600">{car.price}</span>
                </div>
                
                <p className="text-gray-600 mb-3">{car.car_model} • {car.car_model_year}</p>
                
                <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <FaUsers className="mr-1" />
                    <span>{car.seats} seats</span>
                  </div>
                  <div className="flex items-center">
                    <FaGasPump className="mr-1" />
                    <span>{car.fuelType}</span>
                  </div>
                  <div className="flex items-center">
                    <FaCog className="mr-1" />
                    <span>{car.transmission}</span>
                  </div>
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="mr-1" />
                    <span>{car.location}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {car.reviews} reviews
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleCarClick(car)}
                      className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <FaEye className="text-sm" />
                    </button>
                    <button 
                      onClick={() => handleBookNow(car.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredCars.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚗</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No cars found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Car Details Modal */}
      <CarDetailsModal
        car={selectedCar}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBookNow={handleBookNow}
      />
    </div>
  );
}

export default CarList;