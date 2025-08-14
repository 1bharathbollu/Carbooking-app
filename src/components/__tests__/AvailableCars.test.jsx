import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import AvailableCars from '../AvailableCars';
import { cars } from '../../data/cars';
import { MemoryRouter } from 'react-router-dom';

test('renders all available cars and handles Book Now', () => {
  const setSelectedCarId = jest.fn();
  const { getByText, getAllByRole } = render(
    <MemoryRouter>
      <AvailableCars setSelectedCarId={setSelectedCarId} />
    </MemoryRouter>
  );

  cars.forEach(car => {
    expect(getByText(car.name)).toBeInTheDocument();
    expect(getByText(`$${car.price}/day`)).toBeInTheDocument();
  });

  // Click the first "Book Now" button
  fireEvent.click(getAllByRole('button', { name: /Book Now/i })[0]);
  expect(setSelectedCarId).toHaveBeenCalled();
});