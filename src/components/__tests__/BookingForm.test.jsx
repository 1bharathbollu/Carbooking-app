import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import BookingForm from '../BookingForm';
import { cars } from '../../data/cars';
import { MemoryRouter } from 'react-router-dom';

test('submits booking form with selected car', () => {
  const onBook = jest.fn();
  const setSelectedCarId = jest.fn();
  const currentUser = { name: 'John', email: 'john@example.com' };

  const { getByLabelText, getByRole } = render(
    <MemoryRouter>
      <BookingForm
        onBook={onBook}
        selectedCarId={cars[0].id}
        setSelectedCarId={setSelectedCarId}
        currentUser={currentUser}
      />
    </MemoryRouter>
  );

  fireEvent.change(getByLabelText(/Booking Date/i), { target: { value: '2025-08-12' } });
  fireEvent.click(getByRole('button', { name: /Book Now/i }));
  expect(onBook).toHaveBeenCalled();
});