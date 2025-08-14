import React, { useState } from 'react';
import { FaTimes, FaStar, FaUsers, FaGasPump, FaCog, FaMapMarkerAlt, FaCalendarAlt, FaShieldAlt, FaCheckCircle } from 'react-icons/fa';

function CarDetailsModal({ car, isOpen, onClose, onBookNow }) {
  const [selectedTab, setSelectedTab] = useState('details');

  if (!isOpen || !car) return null;

  const features = [
    { icon: FaUsers, label: 'Seats', value: car.seats || '5' },
    { icon: FaGasPump, label: 'Fuel Type', value: car.fuelType || 'Gasoline' },
    { icon: FaCog, label: 'Transmission', value: car.transmission || 'Automatic' },
    { icon: FaMapMarkerAlt, label: 'Location', value: car.location || 'Downtown' }
  ];

  const specifications = [
    { label: 'Make', value: car.car },
    { label: 'Model', value: car.car_model },
    { label: 'Year', value: car.car_model_year },
    { label: 'Color', value: car.car_color },
    { label: 'VIN', value: car.car_vin },
    { label: 'Mileage', value: `${car.mileage || '15,000'} miles` }
  ];

  const includedFeatures = [
    'Unlimited mileage',
    'Basic insurance coverage',
    '24/7 roadside assistance',
    'Free cancellation up to 24h before',
    'Clean and sanitized vehicle',
    'Full tank of fuel'
  ];

  const addOns = [
    { id: 'insurance', label: 'Additional Insurance', price: 25, description: 'Enhanced coverage for peace of mind' },
    { id: 'gps', label: 'GPS Navigation', price: 15, description: 'Turn-by-turn navigation system' },
    { id: 'childSeat', label: 'Child Safety Seat', price: 20, description: 'Safe and comfortable for children' },
    { id: 'wifi', label: 'Mobile WiFi Hotspot', price: 10, description: 'Stay connected on the go' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{car.car} {car.car_model}</h2>
            <p className="text-gray-600">{car.car_model_year} • {car.car_color}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FaTimes className="text-gray-500" />
          </button>
        </div>

        {/* Image and Quick Info */}
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="relative">
              <img
                src={car.image}
                alt={`${car.car} ${car.car_model}`}
                className="w-full h-64 object-cover rounded-lg"
              />
              <div className="absolute top-3 left-3">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  car.availability ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                }`}>
                  {car.availability ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <div className="absolute top-3 right-3">
                <div className="flex items-center bg-black bg-opacity-50 text-white px-3 py-1 rounded">
                  <FaStar className="text-yellow-400 mr-1" />
                  <span className="text-sm">{car.rating}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="text-3xl font-bold text-blue-600 mb-4">{car.price}/day</div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <Icon className="text-blue-600" />
                      <div>
                        <div className="text-sm text-gray-500">{feature.label}</div>
                        <div className="font-medium">{feature.value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Reviews</span>
                  <span className="font-medium">{car.reviews} reviews</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Rating</span>
                  <div className="flex items-center">
                    <FaStar className="text-yellow-400 mr-1" />
                    <span className="font-medium">{car.rating}/5</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-8 px-6">
            {[
              { id: 'details', label: 'Details' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'features', label: 'Features' },
              { id: 'addons', label: 'Add-ons' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                  selectedTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {selectedTab === 'details' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Car Description</h3>
              <p className="text-gray-600 mb-6">
                Experience the perfect blend of comfort and performance with this {car.car} {car.car_model}. 
                This {car.car_model_year} model features modern amenities and reliable engineering, making it 
                ideal for both business and leisure travel.
              </p>
              
              <h4 className="font-semibold mb-3">What's Included</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {includedFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <FaCheckCircle className="text-green-500" />
                    <span className="text-gray-600">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedTab === 'specifications' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Technical Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {specifications.map((spec, index) => (
                  <div key={index} className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">{spec.label}</span>
                    <span className="font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedTab === 'features' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Vehicle Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Comfort & Convenience</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Air conditioning</li>
                    <li>• Power windows</li>
                    <li>• Bluetooth connectivity</li>
                    <li>• USB charging ports</li>
                    <li>• Cruise control</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Safety & Security</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Anti-lock brakes</li>
                    <li>• Airbags</li>
                    <li>• Electronic stability control</li>
                    <li>• Backup camera</li>
                    <li>• Tire pressure monitoring</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'addons' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Additional Services</h3>
              <div className="space-y-4">
                {addOns.map(addon => (
                  <div key={addon.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FaShieldAlt className="text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{addon.label}</h4>
                        <p className="text-sm text-gray-600">{addon.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-blue-600">${addon.price}/day</div>
                      <button className="text-sm text-blue-600 hover:text-blue-700">
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="text-center sm:text-left">
              <div className="text-2xl font-bold text-blue-600">{car.price}/day</div>
              <div className="text-sm text-gray-600">Base price, taxes and fees extra</div>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onBookNow(car.id);
                  onClose();
                }}
                disabled={!car.availability}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CarDetailsModal;
