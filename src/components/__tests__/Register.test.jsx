import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import Register from '../Register';
import { MemoryRouter } from 'react-router-dom';

test('renders Register form and submits user data', () => {
  const onRegister = jest.fn();
  const { getByLabelText, getByRole } = render(
    <MemoryRouter>
      <Register onRegister={onRegister} />
    </MemoryRouter>
  );

  fireEvent.change(getByLabelText(/Name/i), { target: { value: 'John' } });
  fireEvent.change(getByLabelText(/Email/i), { target: { value: 'john@example.com' } });
  fireEvent.change(getByLabelText(/Password/i), { target: { value: '123456' } });

  fireEvent.click(getByRole('button', { name: /Register/i }));
  expect(onRegister).toHaveBeenCalledWith({
    name: 'John',
    email: 'john@example.com',
    password: '123456',
  });
});