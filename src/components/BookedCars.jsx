import React, { useState, useEffect } from 'react';
import { FaCar, FaCalendarAlt, FaMapMarkerAlt, FaClock, FaStar, FaCheckCircle, FaTimesCircle, FaEye, FaTrash, FaDownload } from 'react-icons/fa';

function BookedCars() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, completed, cancelled
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const loadBookings = () => {
    setLoading(true);
    try {
      const storedBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      // Transform the stored data to match the expected format
      const transformedBookings = storedBookings.map(booking => ({
        id: booking.id,
        car: {
          id: booking.carId,
          make: booking.carName?.split(' ')[0] || 'Car',
          model: booking.carName?.split(' ').slice(1).join(' ') || 'Model',
          year: new Date().getFullYear(),
          image: booking.image || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
          price: `$${Math.round(booking.totalPrice / 3)}/day`
        },
        startDate: booking.pickupDate,
        endDate: booking.returnDate,
        pickupLocation: booking.pickupLocation,
        dropoffLocation: booking.returnLocation,
        totalPrice: booking.totalPrice,
        status: booking.status || 'confirmed',
        paymentStatus: 'paid',
        bookingDate: booking.createdAt,
        duration: Math.ceil((new Date(booking.returnDate) - new Date(booking.pickupDate)) / (1000 * 60 * 60 * 24)),
        additionalServices: [
          booking.insurance && 'Insurance',
          booking.gps && 'GPS Navigation',
          booking.childSeat && 'Child Seat'
        ].filter(Boolean),
        rating: null,
        review: null
      }));
      setBookings(transformedBookings);
    } catch (error) {
      console.error('Error loading bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch bookings from localStorage
  useEffect(() => {
    loadBookings();
  }, []);

  // Refresh bookings when component comes into focus
  useEffect(() => {
    const handleFocus = () => {
      loadBookings();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <FaCheckCircle className="text-blue-600" />;
      case 'active':
        return <FaClock className="text-green-600" />;
      case 'completed':
        return <FaCheckCircle className="text-gray-600" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-600" />;
      default:
        return <FaClock className="text-gray-600" />;
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  const handleCancelBooking = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      setBookings(bookings.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      ));
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetails(true);
  };

  const handleDownloadReceipt = (booking) => {
    // In a real app, this would generate and download a PDF receipt
    alert('Receipt download feature would be implemented here');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
          <p className="text-gray-600">Manage your car rental bookings</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaCar className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-800">{bookings.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-800">
                  {bookings.filter(b => b.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-gray-100 rounded-lg">
                <FaCheckCircle className="text-gray-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-800">
                  {bookings.filter(b => b.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaStar className="text-yellow-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-gray-800">
                  {bookings.filter(b => b.rating).length > 0 
                    ? (bookings.filter(b => b.rating).reduce((sum, b) => sum + b.rating, 0) / bookings.filter(b => b.rating).length).toFixed(1)
                    : 'N/A'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-gray-700 font-medium">Filter by:</span>
            {['all', 'confirmed', 'active', 'completed', 'cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        <div className="space-y-6">
          {filteredBookings.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FaCar className="text-gray-400 text-6xl mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-6">
                {filter === 'all' 
                  ? "You haven't made any bookings yet."
                  : `No ${filter} bookings found.`
                }
              </p>
              <button
                onClick={() => window.location.href = '/cars'}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Browse Cars
              </button>
            </div>
          ) : (
            filteredBookings.map(booking => (
              <div key={booking.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Car Image */}
                    <div className="lg:w-48 lg:flex-shrink-0">
                      <img
                        src={booking.car.image}
                        alt={`${booking.car.make} ${booking.car.model}`}
                        className="w-full h-32 lg:h-48 object-cover rounded-lg"
                      />
                    </div>

                    {/* Booking Details */}
                    <div className="flex-1">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-800 mb-2">
                            {booking.car.year} {booking.car.make} {booking.car.model}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <span className="flex items-center gap-1">
                              <FaCalendarAlt />
                              {booking.duration} days
                            </span>
                            <span className="flex items-center gap-1">
                              <FaMapMarkerAlt />
                              {booking.pickupLocation}
                            </span>
                            <span className="text-lg font-semibold text-blue-600">
                              ${booking.totalPrice}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mb-4 lg:mb-0">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${getStatusColor(booking.status)}`}>
                            {getStatusIcon(booking.status)}
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Pickup Date</p>
                          <p className="font-medium">{new Date(booking.startDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Return Date</p>
                          <p className="font-medium">{new Date(booking.endDate).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Additional Services */}
                      {booking.additionalServices.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm text-gray-600 mb-2">Additional Services:</p>
                          <div className="flex flex-wrap gap-2">
                            {booking.additionalServices.map((service, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Rating */}
                      {booking.rating && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={`text-sm ${
                                    i < booking.rating ? 'text-yellow-400' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600">{booking.rating}/5</span>
                          </div>
                          {booking.review && (
                            <p className="text-sm text-gray-600 mt-1 italic">"{booking.review}"</p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleViewDetails(booking)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <FaEye />
                          View Details
                        </button>
                        
                        <button
                          onClick={() => handleDownloadReceipt(booking)}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          <FaDownload />
                          Download Receipt
                        </button>

                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <FaTrash />
                            Cancel Booking
                          </button>
                        )}

                        {booking.status === 'completed' && !booking.rating && (
                          <button
                            onClick={() => window.location.href = `/review/${booking.id}`}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <FaStar />
                            Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Details Modal */}
      {showDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Booking Details</h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimesCircle className="text-xl" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Car Info */}
                <div className="flex gap-4">
                  <img
                    src={selectedBooking.car.image}
                    alt={`${selectedBooking.car.make} ${selectedBooking.car.model}`}
                    className="w-32 h-24 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {selectedBooking.car.year} {selectedBooking.car.make} {selectedBooking.car.model}
                    </h3>
                    <p className="text-gray-600">{selectedBooking.car.price}/day</p>
                  </div>
                </div>

                {/* Booking Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Booking Information</h4>
                    <div className="space-y-2 text-sm">
                      <p><span className="text-gray-600">Booking ID:</span> #{selectedBooking.id}</p>
                      <p><span className="text-gray-600">Status:</span> 
                        <span className={`ml-2 px-2 py-1 rounded-full text-xs ${getStatusColor(selectedBooking.status)}`}>
                          {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                        </span>
                      </p>
                      <p><span className="text-gray-600">Payment Status:</span> {selectedBooking.paymentStatus}</p>
                      <p><span className="text-gray-600">Total Amount:</span> ${selectedBooking.totalPrice}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Rental Period</h4>
                    <div className="space-y-2 text-sm">
                      <p><span className="text-gray-600">Pickup:</span> {new Date(selectedBooking.startDate).toLocaleDateString()}</p>
                      <p><span className="text-gray-600">Return:</span> {new Date(selectedBooking.endDate).toLocaleDateString()}</p>
                      <p><span className="text-gray-600">Duration:</span> {selectedBooking.duration} days</p>
                    </div>
                  </div>
                </div>

                {/* Locations */}
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Pickup & Return</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Pickup Location</p>
                      <p className="font-medium">{selectedBooking.pickupLocation}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Return Location</p>
                      <p className="font-medium">{selectedBooking.dropoffLocation}</p>
                    </div>
                  </div>
                </div>

                {/* Additional Services */}
                {selectedBooking.additionalServices.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Additional Services</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedBooking.additionalServices.map((service, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Review */}
                {selectedBooking.rating && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Your Review</h4>
                    <div className="flex items-center gap-2 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={`${
                            i < selectedBooking.rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-gray-600">{selectedBooking.rating}/5</span>
                    </div>
                    {selectedBooking.review && (
                      <p className="text-gray-600 italic">"{selectedBooking.review}"</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownloadReceipt(selectedBooking)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Download Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookedCars;