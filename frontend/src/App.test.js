import { render, screen } from '@testing-library/react';
import App from './App';
import { getDashboardPath } from './context/AuthContext';

test('renders CareLink sign-in portal without public registration', () => {
  render(<App />);
  expect(screen.getByText(/Sign In to CareLink/i)).toBeInTheDocument();
  expect(screen.queryByText(/Register Staff/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/Sign Up/i)).not.toBeInTheDocument();
});

test('maps each hospital role to its dedicated dashboard path', () => {
  expect(getDashboardPath('admin')).toBe('/admin');
  expect(getDashboardPath('staff')).toBe('/staff');
  expect(getDashboardPath('doctor')).toBe('/doctor');
  expect(getDashboardPath('patient')).toBe('/patient');
});
