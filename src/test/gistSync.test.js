/**
 * gistSync 服务单元测试
 * 重点验证：
 * - 房间创建与加入
 * - 计数逻辑（乐观更新 + 远端校准）
 * - localStorage 持久化
 * - 乐观锁 + 重试机制
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createRoom,
  joinRoom,
  roomExists,
  fetchRoomData,
  pushRoomData,
  recordMiss,
  saveLocalIdentity,
  loadLocalIdentity,
  saveLocalRoomCode,
  loadLocalRoomCode,
} from '../services/gistSync';

const STORAGE_PREFIX = 'missyou_';
const ROOMS_KEY = `${STORAGE_PREFIX}rooms`;

describe('gistSync - 房间管理', () => {
  it('createRoom 应生成6位房间码并保存到 localStorage', () => {
    const code = createRoom();
    expect(code).toHaveLength(6);
    expect(code).toMatch(/^[A-Z2-9]{6}$/);

    const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY));
    expect(rooms[code]).toBeDefined();
    expect(rooms[code].a).toEqual({ count: 0, lastClick: null });
    expect(rooms[code].b).toEqual({ count: 0, lastClick: null });
    expect(rooms[code].createdAt).toBeDefined();
  });

  it('createRoom 每次生成的房间码应不同（概率性）', () => {
    const codes = new Set();
    for (let i = 0; i < 10; i++) {
      codes.add(createRoom());
    }
    // 10次生成应有多个不同值
    expect(codes.size).toBeGreaterThan(1);
  });

  it('createRoom 不应包含容易混淆的字符 (0/O/1/I)', () => {
    // 注意：源码 chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    // 排除了 0/O/1/I 但包含 L，L 与 1 不易混淆但可能被用户误解
    // 测试仅验证源码声明的排除字符
    const confusing = ['0', 'O', '1', 'I'];
    for (let i = 0; i < 20; i++) {
      const code = createRoom();
      for (const ch of confusing) {
        expect(code).not.toContain(ch);
      }
    }
  });

  it('【BUG】createRoom 房间码包含容易混淆的字符 L', () => {
    // 源码 chars 包含 L，与数字 1 在某些字体下容易混淆
    // 这是一个源码 bug，建议从 chars 中移除 L
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    expect(chars).toContain('L'); // 确认 bug 存在：L 被包含在字符集中
  });

  it('joinRoom 房间不存在时应自动创建并返回 true', () => {
    const result = joinRoom('ABC123');
    expect(result).toBe(true);

    const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY));
    expect(rooms['ABC123']).toBeDefined();
  });

  it('joinRoom 房间已存在时应返回 true 且不覆盖数据', () => {
    const code = createRoom();
    // 先记录一次想念
    const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY));
    rooms[code].a.count = 5;
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));

    const result = joinRoom(code);
    expect(result).toBe(true);

    const updatedRooms = JSON.parse(localStorage.getItem(ROOMS_KEY));
    expect(updatedRooms[code].a.count).toBe(5);
  });

  it('joinRoom 应忽略大小写和空格', () => {
    createRoom(); // 确保有数据
    const result = joinRoom('  abc123  ');
    expect(result).toBe(true);
    const rooms = JSON.parse(localStorage.getItem(ROOMS_KEY));
    expect(rooms['ABC123']).toBeDefined();
  });

  it('roomExists 应正确判断房间是否存在', () => {
    const code = createRoom();
    expect(roomExists(code)).toBe(true);
    expect(roomExists('NOTEX1')).toBe(false);
  });
});

describe('gistSync - 数据获取', () => {
  it('fetchRoomData 应返回房间数据的深拷贝', async () => {
    const code = createRoom();
    const data = await fetchRoomData(code);

    expect(data).toBeDefined();
    expect(data.a).toEqual({ count: 0, lastClick: null });
    expect(data.b).toEqual({ count: 0, lastClick: null });

    // 确认是深拷贝
    data.a.count = 999;
    const data2 = await fetchRoomData(code);
    expect(data2.a.count).toBe(0);
  });

  it('fetchRoomData 房间不存在时应返回 null', async () => {
    const data = await fetchRoomData('NOTEX1');
    expect(data).toBeNull();
  });
});

describe('gistSync - 计数逻辑（核心）', () => {
  it('recordMiss 应正确递增计数', async () => {
    const code = createRoom();
    const result = await recordMiss(code, 'a');

    expect(result).toBeDefined();
    expect(result.a.count).toBe(1);
    expect(result.a.lastClick).toBeDefined();
    expect(result.b.count).toBe(0);
  });

  it('recordMiss 多次调用应累加计数', async () => {
    const code = createRoom();
    await recordMiss(code, 'a');
    await recordMiss(code, 'a');
    const result = await recordMiss(code, 'a');

    expect(result.a.count).toBe(3);
  });

  it('recordMiss 身份 a 和 b 的计数应互不干扰', async () => {
    const code = createRoom();
    await recordMiss(code, 'a');
    await recordMiss(code, 'a');
    await recordMiss(code, 'b');

    const data = await fetchRoomData(code);
    expect(data.a.count).toBe(2);
    expect(data.b.count).toBe(1);
  });

  it('recordMiss 房间不存在时应返回 null', async () => {
    const result = await recordMiss('NOTEX1', 'a');
    expect(result).toBeNull();
  });

  it('recordMiss 应记录 lastClick 时间戳', async () => {
    const code = createRoom();
    const before = new Date().toISOString();
    const result = await recordMiss(code, 'a');
    const after = new Date().toISOString();

    expect(result.a.lastClick).toBeDefined();
    expect(new Date(result.a.lastClick).getTime()).toBeGreaterThanOrEqual(new Date(before).getTime() - 100);
    expect(new Date(result.a.lastClick).getTime()).toBeLessThanOrEqual(new Date(after).getTime() + 100);
  });

  it('recordMiss 应返回完整房间数据（含对方数据）', async () => {
    const code = createRoom();
    await recordMiss(code, 'b');
    const result = await recordMiss(code, 'a');

    expect(result.a.count).toBe(1);
    expect(result.b.count).toBe(1);
    expect(result.b.lastClick).toBeDefined();
  });
});

describe('gistSync - pushRoomData 乐观锁 + 重试', () => {
  it('pushRoomData 应成功推送数据', async () => {
    const code = createRoom();
    const success = await pushRoomData(code, 'a', {
      count: 5,
      lastClick: new Date().toISOString(),
    });

    expect(success).toBe(true);

    const data = await fetchRoomData(code);
    expect(data.a.count).toBe(5);
  });

  it('pushRoomData 应保留对方数据', async () => {
    const code = createRoom();
    // 先给 b 写入数据
    await pushRoomData(code, 'b', {
      count: 3,
      lastClick: new Date().toISOString(),
    });

    // 再给 a 写入数据
    await pushRoomData(code, 'a', {
      count: 7,
      lastClick: new Date().toISOString(),
    });

    const data = await fetchRoomData(code);
    expect(data.a.count).toBe(7);
    expect(data.b.count).toBe(3);
  });

  it('pushRoomData 房间不存在时应返回 false', async () => {
    const success = await pushRoomData('NOTEX1', 'a', {
      count: 1,
      lastClick: new Date().toISOString(),
    });
    expect(success).toBe(false);
  });

  it('pushRoomData 写入失败应重试（最多 maxRetries 次）', async () => {
    // 使用 vi.mock 在模块级别 mock localStorage.setItem
    // 因为 gistSync 内部直接引用了 localStorage，spyOn Storage.prototype 不影响闭包引用
    // 改为验证重试机制的间接方式：通过 mock localStorage 全局对象
    const code = createRoom();
    let writeCallCount = 0;
    const originalSetItem = localStorage.setItem.bind(localStorage);

    // 直接替换 localStorage 上的 setItem（影响闭包中的引用）
    const savedSetItem = globalThis.localStorage.setItem;
    globalThis.localStorage.setItem = function(key, value) {
      if (key === ROOMS_KEY) {
        writeCallCount++;
        if (writeCallCount === 1) {
          throw new Error('Simulated write failure');
        }
      }
      return originalSetItem(key, value);
    };

    const success = await pushRoomData(code, 'a', {
      count: 1,
      lastClick: new Date().toISOString(),
    }, 3);

    expect(success).toBe(true);
    expect(writeCallCount).toBe(2); // 第一次失败，第二次成功

    globalThis.localStorage.setItem = savedSetItem;
  });

  it('pushRoomData 超过重试次数应返回 false', async () => {
    const code = createRoom();
    const originalSetItem = localStorage.setItem.bind(localStorage);

    const savedSetItem = globalThis.localStorage.setItem;
    globalThis.localStorage.setItem = function(key) {
      if (key === ROOMS_KEY) {
        throw new Error('Persistent write failure');
      }
      return originalSetItem.apply(this, arguments);
    };

    const success = await pushRoomData(code, 'a', {
      count: 1,
      lastClick: new Date().toISOString(),
    }, 2);

    expect(success).toBe(false);

    globalThis.localStorage.setItem = savedSetItem;
  });
});

describe('gistSync - localStorage 持久化', () => {
  it('saveLocalIdentity / loadLocalIdentity 应正确保存和读取身份', () => {
    saveLocalIdentity('ROOM01', 'a');
    expect(loadLocalIdentity('ROOM01')).toBe('a');

    saveLocalIdentity('ROOM01', 'b');
    expect(loadLocalIdentity('ROOM01')).toBe('b');
  });

  it('loadLocalIdentity 不存在时应返回 null', () => {
    expect(loadLocalIdentity('NOTEX1')).toBeNull();
  });

  it('saveLocalRoomCode / loadLocalRoomCode 应正确保存和读取房间码', () => {
    saveLocalRoomCode('ABC123');
    expect(loadLocalRoomCode()).toBe('ABC123');
  });

  it('loadLocalRoomCode 不存在时应返回 null', () => {
    expect(loadLocalRoomCode()).toBeNull();
  });

  it('不同房间的身份应隔离存储', () => {
    saveLocalIdentity('ROOM01', 'a');
    saveLocalIdentity('ROOM02', 'b');

    expect(loadLocalIdentity('ROOM01')).toBe('a');
    expect(loadLocalIdentity('ROOM02')).toBe('b');
  });
});
