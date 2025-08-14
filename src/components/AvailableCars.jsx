import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { carApi } from '../api/carApi';
const AvailableCars = ({ setSelectedCarId }) => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
    const [cars1, setCars1] = useState([]);
  const [loading1, setLoading1] = useState(true);

  useEffect(() => {
    fetch('https://myfakeapi.com/api/cars/')
      .then(res => res.json())
      .then(data => {
        setCars1(data.cars);
        setLoading1(false);
      })
      .catch(() => setLoading1(false));
  }, []);
  const [filters, setFilters] = useState({
    type: '',
    transmission: '',
    fuelType: '',
    minPrice: '',
    maxPrice: '',
    minSeats: '',
    maxSeats: ''
  });
  const [carTypes, setCarTypes] = useState({});
  const history = useHistory();

  useEffect(() => {
    fetchCarTypes();
    fetchCars();
  }, []);

  const fetchCarTypes = async () => {
    try {
      const types = await carApi.getCarTypes();
      setCarTypes(types);
    } catch (error) {
      console.error('Failed to fetch car types:', error);
    }
  };

  const fetchCars = async (newFilters = filters) => {
    try {
      setLoading(true);
      setError('');
      
      // Remove empty filters
      const cleanFilters = Object.keys(newFilters).reduce((acc, key) => {
        if (newFilters[key] !== '' && newFilters[key] !== null && newFilters[key] !== undefined) {
          acc[key] = newFilters[key];
        }
        return acc;
      }, {});

      const response = await carApi.getCars(cleanFilters);
      setCars(response.cars || []);
    } catch (error) {
      setError(error.message || 'Failed to fetch cars');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchCars(newFilters);
  };

  const handleBookNow = (carId) => {
    setSelectedCarId(carId);
    history.push('/book');
  };

  const clearFilters = () => {
    const emptyFilters = {
      type: '',
      transmission: '',
      fuelType: '',
      minPrice: '',
      maxPrice: '',
      minSeats: '',
      maxSeats: ''
    };
    setFilters(emptyFilters);
    fetchCars(emptyFilters);
  };

  if (loading && cars.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Available Cars</h1>
      
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Car Type</label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Types</option>
              {carTypes.types?.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Transmission</label>
            <select
              value={filters.transmission}
              onChange={(e) => handleFilterChange('transmission', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Transmissions</option>
              {carTypes.transmissions?.map(transmission => (
                <option key={transmission} value={transmission}>{transmission.charAt(0).toUpperCase() + transmission.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type</label>
            <select
              value={filters.fuelType}
              onChange={(e) => handleFilterChange('fuelType', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Fuel Types</option>
              {carTypes.fuelTypes?.map(fuelType => (
                <option key={fuelType} value={fuelType}>{fuelType.charAt(0).toUpperCase() + fuelType.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <div className="flex space-x-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-1/2 border border-gray-300 rounded-md px-3 py-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-1/2 border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          <button
            onClick={clearFilters}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Cars Grid */}
      {loading ? (
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
        </div>
      ) : cars.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No cars found</h3>
          <p className="text-gray-500">Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <div key={car._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative h-48 bg-gray-200">
                {car.primaryImage ? (
                  <img
                    src={car.primaryImage}
                    alt={car.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                    No Image Available
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-sm">
                  ${car.pricePerDay}/day
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {car.year} {car.make} {car.model}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Type:</span>
                    <span className="capitalize">{car.type}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Transmission:</span>
                    <span className="capitalize">{car.transmission}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Fuel:</span>
                    <span className="capitalize">{car.fuelType}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Seats:</span>
                    <span>{car.seats}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Color:</span>
                    <span>{car.color}</span>
                  </div>
                </div>

                {car.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {car.description}
                  </p>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-2xl font-bold text-blue-600">
                    ${car.pricePerDay}
                    <span className="text-sm font-normal text-gray-500">/day</span>
                  </div>
                  <button
                    onClick={() => handleBookNow(car._id)}
                    className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
        <div>
      <h2>Available Cars</h2>
      <ul>
        {cars1.map(car => (
          <li key={car.id}>
            <strong>{car.car}</strong> - {car.car_model} ({car.car_year})<br />
            Color: {car.car_color} | Price: ${car.price}
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
};

export default AvailableCars;