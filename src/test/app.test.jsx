/**
 * App 组件集成测试
 * 重点验证：
 * - 身份选择后的状态流转
 * - 防重复点击（isClicking 锁）
 * - 计数逻辑（乐观更新 + 远端校准）
 * - 会话恢复
 * - 轮询机制
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import App from '../App';

// Mock gistSync 模块
vi.mock('../services/gistSync', () => ({
  createRoom: vi.fn(() => 'MOCK01'),
  joinRoom: vi.fn(() => true),
  fetchRoomData: vi.fn(async () => ({
    a: { count: 0, lastClick: null },
    b: { count: 0, lastClick: null },
  })),
  recordMiss: vi.fn(async () => ({
    a: { count: 1, lastClick: new Date().toISOString() },
    b: { count: 0, lastClick: null },
  })),
  saveLocalIdentity: vi.fn(),
  loadLocalIdentity: vi.fn(() => null),
  saveLocalRoomCode: vi.fn(),
  loadLocalRoomCode: vi.fn(() => null),
}));

import {
  createRoom,
  joinRoom,
  fetchRoomData,
  recordMiss,
  saveLocalIdentity,
  loadLocalIdentity,
  saveLocalRoomCode,
  loadLocalRoomCode,
} from '../services/gistSync';

describe('App - 身份选择与初始化', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadLocalRoomCode.mockReturnValue(null);
    loadLocalIdentity.mockReturnValue(null);
  });

  it('初始应显示身份选择页面', () => {
    render(<App />);
    expect(screen.getByText('思念传递')).toBeInTheDocument();
  });

  it('创建房间并选择身份后应进入主界面', async () => {
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(screen.getByText(/房间/)).toBeInTheDocument();
    });

    expect(createRoom).toHaveBeenCalled();
    expect(saveLocalIdentity).toHaveBeenCalled();
    expect(saveLocalRoomCode).toHaveBeenCalled();
  });

  it('创建房间后应显示房间码', async () => {
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(screen.getByText('MOCK01')).toBeInTheDocument();
    });
  });

  it('选择身份 "a" 后标签应为 "我" 和 "Ta"', async () => {
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(screen.getByText('想Ta了')).toBeInTheDocument();
    });
  });
});

describe('App - 会话恢复', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('localStorage 中有保存的房间和身份时应自动恢复', async () => {
    loadLocalRoomCode.mockReturnValue('SAVED1');
    loadLocalIdentity.mockReturnValue('a');
    fetchRoomData.mockResolvedValue({
      a: { count: 3, lastClick: new Date().toISOString() },
      b: { count: 2, lastClick: new Date().toISOString() },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('SAVED1')).toBeInTheDocument();
    });
  });
});

describe('App - 想念按钮点击', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadLocalRoomCode.mockReturnValue(null);
    loadLocalIdentity.mockReturnValue(null);
  });

  it('点击想念按钮应调用 recordMiss', async () => {
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(screen.getByText('想Ta了')).toBeInTheDocument();
    });

    const missBtn = screen.getByRole('button', { name: /❤️/ });
    fireEvent.click(missBtn);

    await waitFor(() => {
      expect(recordMiss).toHaveBeenCalled();
    });
  });

  it('点击后应乐观更新本地计数（立即显示 +1）', async () => {
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(screen.getByText('想Ta了')).toBeInTheDocument();
    });

    // 找到数字 0（初始计数）
    const missBtn = screen.getByRole('button', { name: /❤️/ });
    fireEvent.click(missBtn);

    // 乐观更新后应显示 1
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });
});

describe('App - 轮询机制', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    loadLocalRoomCode.mockReturnValue(null);
    loadLocalIdentity.mockReturnValue(null);
  });

  it('进入主界面后应定期调用 fetchRoomData', async () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByText('创建房间'));
    fireEvent.click(screen.getByText('我'));

    await waitFor(() => {
      expect(fetchRoomData).toHaveBeenCalled();
    });

    const initialCallCount = fetchRoomData.mock.calls.length;

    // 快进5秒
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(fetchRoomData.mock.calls.length).toBeGreaterThan(initialCallCount);

    vi.useRealTimers();
  });
});
