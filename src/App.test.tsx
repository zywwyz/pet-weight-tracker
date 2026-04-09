import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

const { readEnvMock } = vi.hoisted(() => ({
  readEnvMock: vi.fn(() => ({
    avatarBucket: 'pet-avatars',
    supabaseAnonKey: 'public-anon-key',
    supabaseUrl: 'https://example.supabase.co',
  })),
}));

vi.mock('./lib/env', () => ({
  readEnv: readEnvMock,
}));

describe('App', () => {
  it('renders the household pet weight tracker heading', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /家庭宠物体重记录/i }),
    ).toBeInTheDocument();
  });

  it('does not show the old read-only visitor message in shared-link mode', () => {
    render(<App />);

    expect(screen.queryByText('当前为只读模式')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '正在加载宠物看板' })).toBeInTheDocument();
  });

  it('shows a setup hint when Supabase config is still placeholder text', async () => {
    readEnvMock.mockImplementationOnce(() => {
      throw new Error(
        'Environment variable is still using a placeholder value: VITE_SUPABASE_URL',
      );
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: '还差一点配置' })).toBeInTheDocument();
    expect(
      screen.getByText(/VITE_SUPABASE_URL/i),
    ).toBeInTheDocument();
  });
});
