import { Link } from 'react-router-dom';

const Navbar = ({ currentUser, onLogout }) => (
  <nav className="bg-blue-500 p-4">
    <div className="container mx-auto flex justify-between">
      <h1 className="text-white text-2xl">Car Booking App</h1>
      <div>
        <Link to="/cars" className="text-white px-4">Available Cars</Link>
        <Link to="/booked" className="text-white px-4">Booked Cars</Link>
        <button onClick={onLogout} className="text-white px-4">Logout</button>
      </div>
    </div>
  </nav>
);

export default Navbar;