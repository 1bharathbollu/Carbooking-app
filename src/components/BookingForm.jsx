import React, { useState, useEffect } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaCreditCard, FaShieldAlt, FaCheckCircle, FaStar } from 'react-icons/fa';

function BookingForm({ selectedCarId, setSelectedCarId, currentUser }) {
  const location = useLocation();
  const history = useHistory();
  const [selectedCar, setSelectedCar] = useState(null);
  const [bookingData, setBookingData] = useState({
    pickupDate: '',
    returnDate: '',
    pickupLocation: '',
    returnLocation: '',
    driverAge: '',
    additionalDrivers: 0,
    insurance: false,
    gps: false,
    childSeat: false,
    fuelOption: 'full'
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);

  const locations = [
    'Downtown Office',
    'Airport Terminal 1',
    'Airport Terminal 2',
    'City Center',
    'Suburban Office',
    'Hotel Pickup'
  ];

  const fuelOptions = [
    { value: 'full', label: 'Full Tank (Recommended)', price: 0 },
    { value: 'empty', label: 'Empty Tank', price: -50 },
    { value: 'half', label: 'Half Tank', price: -25 }
  ];

  const addOns = [
    { id: 'insurance', label: 'Additional Insurance', price: 25, icon: FaShieldAlt },
    { id: 'gps', label: 'GPS Navigation', price: 15, icon: FaMapMarkerAlt },
    { id: 'childSeat', label: 'Child Safety Seat', price: 20, icon: FaCheckCircle }
  ];

  useEffect(() => {
    // Get car ID from URL parameters
    const urlParams = new URLSearchParams(location.search);
    const carIdFromUrl = urlParams.get('car');
    const carId = selectedCarId || carIdFromUrl;
    
    if (carId) {
      fetch('https://myfakeapi.com/api/cars/')
        .then(res => res.json())
        .then(data => {
          const car = data.cars.find(c => c.id == carId);
          if (car) {
            setSelectedCar({
              ...car,
              image: `https://images.unsplash.com/photo-${Math.random().toString(36).substring(2, 15)}?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&h=300&q=80`,
              rating: (Math.random() * 2 + 3).toFixed(1),
              reviews: Math.floor(Math.random() * 500) + 50,
              seats: Math.floor(Math.random() * 4) + 4,
              fuelType: ['Petrol', 'Diesel', 'Electric', 'Hybrid'][Math.floor(Math.random() * 4)],
              transmission: ['Automatic', 'Manual'][Math.floor(Math.random() * 2)],
              location: ['Downtown', 'Airport', 'City Center'][Math.floor(Math.random() * 3)]
            });
          } else {
            console.error('Car not found:', carId);
          }
        })
        .catch(error => {
          console.error('Error fetching car:', error);
        });
    }
  }, [selectedCarId, location.search]);

  useEffect(() => {
    if (selectedCar && bookingData.pickupDate && bookingData.returnDate) {
      const basePrice = parseFloat(selectedCar.price.replace('$', '').replace(',', ''));
      const days = Math.ceil((new Date(bookingData.returnDate) - new Date(bookingData.pickupDate)) / (1000 * 60 * 60 * 24));
      let total = basePrice * days;

      // Add-ons
      if (bookingData.insurance) total += 25 * days;
      if (bookingData.gps) total += 15 * days;
      if (bookingData.childSeat) total += 20 * days;

      // Fuel option
      const fuelOption = fuelOptions.find(opt => opt.value === bookingData.fuelOption);
      if (fuelOption) total += fuelOption.price;

      setTotalPrice(total);
    }
  }, [selectedCar, bookingData]);

  const handleInputChange = (field, value) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Create booking data
      const bookingDataToSubmit = {
        carId: selectedCar.id,
        carName: `${selectedCar.car} ${selectedCar.car_model}`,
        pickupDate: bookingData.pickupDate,
        returnDate: bookingData.returnDate,
        pickupLocation: bookingData.pickupLocation,
        returnLocation: bookingData.returnLocation,
        totalPrice: totalPrice,
        status: 'confirmed',
        ...bookingData
      };

      // Store booking in localStorage (simulating backend)
      const existingBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      const newBooking = {
        id: Date.now().toString(),
        ...bookingDataToSubmit,
        createdAt: new Date().toISOString(),
        userId: currentUser?.id || 'user123'
      };
      
      existingBookings.push(newBooking);
      localStorage.setItem('bookings', JSON.stringify(existingBookings));
      
      setLoading(false);
      setStep(3); // Show confirmation
      
      // Redirect to My Bookings page after 3 seconds
      setTimeout(() => {
        history.push('/booked');
      }, 3000);
      
    } catch (error) {
      console.error('Booking error:', error);
      setLoading(false);
    }
  };

  const canProceed = () => {
    return bookingData.pickupDate && 
           bookingData.returnDate && 
           bookingData.pickupLocation && 
           bookingData.returnLocation &&
           bookingData.driverAge;
  };

  if (!selectedCar) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🚗</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No car selected</h3>
          <p className="text-gray-600">Please select a car to book</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-center space-x-8">
            <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                1
              </div>
              <span className="ml-2 font-medium">Car Details</span>
            </div>
            <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                2
              </div>
              <span className="ml-2 font-medium">Booking Details</span>
            </div>
            <div className={`flex items-center ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 3 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                3
              </div>
              <span className="ml-2 font-medium">Confirmation</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Booking Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              {step === 1 && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Car Details</h2>
                  <div className="flex items-center space-x-6">
                    <img
                      src={selectedCar.image}
                      alt={`${selectedCar.car} ${selectedCar.car_model}`}
                      className="w-32 h-24 object-cover rounded-lg"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">{selectedCar.car} {selectedCar.car_model}</h3>
                      <p className="text-gray-600">{selectedCar.car_model_year} • {selectedCar.car_color}</p>
                      <div className="flex items-center mt-2">
                        <FaStar className="text-yellow-400 mr-1" />
                        <span className="text-sm text-gray-600">{selectedCar.rating} ({selectedCar.reviews} reviews)</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{selectedCar.price}</div>
                      <div className="text-sm text-gray-500">per day</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setStep(2)}
                    className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Continue to Booking
                  </button>
                </div>
              )}

              {step === 2 && (
                <form onSubmit={handleSubmit}>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Booking Details</h2>
                  
                  {/* Date Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaCalendarAlt className="inline mr-2" />
                        Pickup Date
                      </label>
                      <input
                        type="datetime-local"
                        value={bookingData.pickupDate}
                        onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                        min={new Date().toISOString().slice(0, 16)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaCalendarAlt className="inline mr-2" />
                        Return Date
                      </label>
                      <input
                        type="datetime-local"
                        value={bookingData.returnDate}
                        onChange={(e) => handleInputChange('returnDate', e.target.value)}
                        min={bookingData.pickupDate || new Date().toISOString().slice(0, 16)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      />
                    </div>
                  </div>

                  {/* Location Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaMapMarkerAlt className="inline mr-2" />
                        Pickup Location
                      </label>
                      <select
                        value={bookingData.pickupLocation}
                        onChange={(e) => handleInputChange('pickupLocation', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      >
                        <option value="">Select pickup location</option>
                        {locations.map(location => (
                          <option key={location} value={location}>{location}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FaMapMarkerAlt className="inline mr-2" />
                        Return Location
                      </label>
                      <select
                        value={bookingData.returnLocation}
                        onChange={(e) => handleInputChange('returnLocation', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      >
                        <option value="">Select return location</option>
                        {locations.map(location => (
                          <option key={location} value={location}>{location}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Driver Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Driver Age
                      </label>
                      <input
                        type="number"
                        value={bookingData.driverAge}
                        onChange={(e) => handleInputChange('driverAge', e.target.value)}
                        min="18"
                        max="80"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Enter your age"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Drivers
                      </label>
                      <input
                        type="number"
                        value={bookingData.additionalDrivers}
                        onChange={(e) => handleInputChange('additionalDrivers', e.target.value)}
                        min="0"
                        max="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  {/* Fuel Option */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Fuel Option</label>
                    <div className="space-y-2">
                      {fuelOptions.map(option => (
                        <label key={option.value} className="flex items-center">
                          <input
                            type="radio"
                            name="fuelOption"
                            value={option.value}
                            checked={bookingData.fuelOption === option.value}
                            onChange={(e) => handleInputChange('fuelOption', e.target.value)}
                            className="mr-3"
                          />
                          <span className="text-sm">{option.label}</span>
                          {option.price !== 0 && (
                            <span className={`ml-auto text-sm ${option.price < 0 ? 'text-green-600' : 'text-gray-600'}`}>
                              {option.price > 0 ? '+' : ''}{option.price}
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Add-ons */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Additional Services</label>
                    <div className="space-y-3">
                      {addOns.map(addon => {
                        const Icon = addon.icon;
                        return (
                          <label key={addon.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                checked={bookingData[addon.id]}
                                onChange={(e) => handleInputChange(addon.id, e.target.checked)}
                                className="mr-3"
                              />
                              <Icon className="mr-2 text-blue-600" />
                              <span className="text-sm font-medium">{addon.label}</span>
                            </div>
                            <span className="text-sm text-gray-600">${addon.price}/day</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={!canProceed() || loading}
                      className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Processing...' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <div className="text-center">
                  <div className="text-6xl mb-4">✅</div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Booking Confirmed!</h2>
                  <p className="text-gray-600 mb-6">
                    Your booking has been successfully confirmed! You will be redirected to My Bookings page in a few seconds.
                  </p>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-green-800 mb-2">Booking Details</h3>
                    <div className="text-sm text-green-700 space-y-1">
                      <p><strong>Car:</strong> {selectedCar.car} {selectedCar.car_model}</p>
                      <p><strong>Pickup:</strong> {bookingData.pickupDate} at {bookingData.pickupLocation}</p>
                      <p><strong>Return:</strong> {bookingData.returnDate} at {bookingData.returnLocation}</p>
                      <p><strong>Total:</strong> ${totalPrice.toFixed(2)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCarId(null);
                      setStep(1);
                      setBookingData({
                        pickupDate: '',
                        returnDate: '',
                        pickupLocation: '',
                        returnLocation: '',
                        driverAge: '',
                        additionalDrivers: 0,
                        insurance: false,
                        gps: false,
                        childSeat: false,
                        fuelOption: 'full'
                      });
                    }}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Book Another Car
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Price Summary</h3>
              
              {selectedCar && (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Base Price</span>
                    <span>{selectedCar.price}/day</span>
                  </div>
                  
                  {bookingData.pickupDate && bookingData.returnDate && (
                    <>
                      <div className="flex justify-between">
                        <span>Duration</span>
                        <span>{Math.ceil((new Date(bookingData.returnDate) - new Date(bookingData.pickupDate)) / (1000 * 60 * 60 * 24))} days</span>
                      </div>
                      
                      {bookingData.insurance && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Insurance</span>
                          <span>+$25/day</span>
                        </div>
                      )}
                      
                      {bookingData.gps && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>GPS</span>
                          <span>+$15/day</span>
                        </div>
                      )}
                      
                      {bookingData.childSeat && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Child Seat</span>
                          <span>+$20/day</span>
                        </div>
                      )}
                      
                      <div className="border-t pt-3">
                        <div className="flex justify-between font-semibold text-lg">
                          <span>Total</span>
                          <span>${totalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
              
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">What's Included</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Unlimited mileage</li>
                  <li>• Basic insurance</li>
                  <li>• 24/7 roadside assistance</li>
                  <li>• Free cancellation up to 24h before</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingForm;