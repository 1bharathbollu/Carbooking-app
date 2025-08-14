import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect, useHistory } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Register from './components/Register';
import Login from './components/Login';
import HomePage from './components/HomePage';
import CarList from './components/CarList';
import BookingForm from './components/BookingForm';
import BookedCars from './components/BookedCars';
import { authApi } from './api/authApi';

// Root app: handles auth state, selected car, and bookings routing.
function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedCarId, setSelectedCarId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing authentication on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (authApi.isAuthenticated()) {
          const user = authApi.getCurrentUser();
          setCurrentUser(user);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        authApi.logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Register user
  const handleRegister = async (userData) => {
    try {
      const user = await authApi.register(userData);
      setCurrentUser(user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Login user
  const handleLogin = async (email, password) => {
    try {
      const user = await authApi.login({ email, password });
      setCurrentUser(user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // Logout user
  const handleLogout = () => {
    authApi.logout();
    setCurrentUser(null);
    setSelectedCarId(null);
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If not logged in, show auth pages
  if (!currentUser) {
    return (
      <Router>
        <Switch>
          <Route path="/register">
            <Register onRegister={handleRegister} />
          </Route>
          <Route path="/login">
            <Login onLogin={handleLogin} />
          </Route>
          <Redirect to="/login" />
        </Switch>
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar currentUser={currentUser} onLogout={handleLogout} />
        <main className="flex-grow">
          <Switch>
            <Route exact path="/">
              <HomePage />
            </Route>
            <Route path="/cars">
              <CarList setSelectedCarId={setSelectedCarId} />
            </Route>
            <Route path="/book">
              <BookingForm
                selectedCarId={selectedCarId}
                setSelectedCarId={setSelectedCarId}
                currentUser={currentUser}
              />
            </Route>
            <Route path="/booked">
              <BookedCars />
            </Route>
            <Redirect to="/" />
          </Switch>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;