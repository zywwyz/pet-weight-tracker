import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

const { readEnvMock } = vi.hoisted(() => ({
  readEnvMock: vi.fn(() => ({
    adminUsername: 'house-admin',
    leancloudAppId: 'app-id',
    leancloudAppKey: 'app-key',
    leancloudServerUrl: 'https://example.leanapp.cn',
  })),
}));

vi.mock('./lib/env', () => ({
  readEnv: readEnvMock,
}));

const mockAuthState = {
  currentUid: null,
  isAdmin: false,
  isInitializing: false,
  isLoading: false,
  status: 'guest' as const,
};

vi.mock('./features/auth/use-admin-auth', () => ({
  useAdminAuth: () => ({
    authState: mockAuthState,
    signIn: async () => undefined,
    signOut: async () => undefined,
  }),
}));

describe('App', () => {
  it('renders the household pet weight tracker heading', () => {
    Object.assign(mockAuthState, {
      currentUid: null,
      isAdmin: false,
      isInitializing: false,
      isLoading: false,
      status: 'guest',
    });
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /家庭宠物体重记录/i }),
    ).toBeInTheDocument();
  });

  it('hides write actions for visitors', () => {
    Object.assign(mockAuthState, {
      currentUid: null,
      isAdmin: false,
      isInitializing: false,
      isLoading: false,
      status: 'guest',
    });
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '管理员登录' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '添加宠物' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '保存记录' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('当前为只读模式')).toBeInTheDocument();
  });

  it('shows an auth-loading message before choosing guest or admin UI', () => {
    Object.assign(mockAuthState, {
      currentUid: null,
      isAdmin: false,
      isInitializing: true,
      isLoading: true,
      status: 'guest',
    });

    render(<App />);

    expect(
      screen.getByRole('heading', { name: '正在确认管理员权限' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '管理员登录' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('当前为只读模式')).not.toBeInTheDocument();
  });

  it('keeps the admin login panel visible while auth actions are in progress', () => {
    Object.assign(mockAuthState, {
      currentUid: null,
      isAdmin: false,
      isInitializing: false,
      isLoading: true,
      status: 'guest',
    });

    render(<App />);

    expect(
      screen.getByRole('heading', { name: '管理员登录' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '正在确认管理员权限' }),
    ).not.toBeInTheDocument();
  });

  it('shows a setup hint when LeanCloud config is still placeholder text', async () => {
    readEnvMock.mockImplementationOnce(() => {
      throw new Error(
        'Environment variable is still using a placeholder value: VITE_LEANCLOUD_APP_ID',
      );
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: '还差一点配置' })).toBeInTheDocument();
    expect(
      screen.getByText(/VITE_LEANCLOUD_APP_ID/i),
    ).toBeInTheDocument();
  });
});
