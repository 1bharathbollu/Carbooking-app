import React from 'react';
import { render } from '@testing-library/react';
import BookedCars from '../BookedCars';

test('shows message when no cars booked', () => {
  const { getByText } = render(<BookedCars bookings={[]} />);
  expect(getByText(/No cars booked yet/i)).toBeInTheDocument();
});

test('displays booked car details', () => {
  const bookings = [
    {
      carName: 'Toyota Camry',
      carPrice: 50,
      carImage: 'test.jpg',
      date: '2025-08-12',
      name: 'John',
      email: 'john@example.com',
    },
  ];
  const { getByText } = render(<BookedCars bookings={bookings} />);
  expect(getByText(/Toyota Camry/i)).toBeInTheDocument();
  expect(getByText(/\$50\/day/i)).toBeInTheDocument();
  expect(getByText(/2025-08-12/i)).toBeInTheDocument();
  expect(getByText(/John/i)).toBeInTheDocument();
});