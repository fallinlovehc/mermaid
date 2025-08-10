import { render, screen } from '@testing-library/react';
import App from './App';
import { test, expect } from '@jest/globals';

test('renders app component', () => {
  render(<App />);
  const appElement = screen.getByTestId('app');
  expect(appElement).not.toBeNull();
});
