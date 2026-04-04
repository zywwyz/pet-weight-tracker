import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the household pet weight tracker heading', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /家庭宠物体重记录/i }),
    ).toBeInTheDocument();
  });
});
