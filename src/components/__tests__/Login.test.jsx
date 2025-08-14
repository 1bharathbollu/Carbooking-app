import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import Login from '../Login';
import { MemoryRouter } from 'react-router-dom';

test('renders Login form and calls onLogin', () => {
  const onLogin = jest.fn(() => true);
  const { getByLabelText, getByRole } = render(
    <MemoryRouter>
      <Login onLogin={onLogin} />
    </MemoryRouter>
  );

  fireEvent.change(getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
  fireEvent.change(getByLabelText(/Password/i), { target: { value: '123456' } });

  fireEvent.click(getByRole('button', { name: /Login/i }));
  expect(onLogin).toHaveBeenCalledWith('john@example.com', '123456');
});