/**
 * loveQuotes 数据集测试
 * 重点验证：
 * - 数组非空且有足够条目
 * - 每条情话非空且无重复
 */
import { describe, it, expect } from 'vitest';
import loveQuotes from '../data/loveQuotes';

describe('loveQuotes - 情话数据集', () => {
  it('情话数组应有足够的条目（至少30条）', () => {
    expect(loveQuotes.length).toBeGreaterThanOrEqual(30);
  });

  it('每条情话应为非空字符串', () => {
    for (const quote of loveQuotes) {
      expect(typeof quote).toBe('string');
      expect(quote.trim().length).toBeGreaterThan(0);
    }
  });

  it('情话不应有完全重复的条目', () => {
    const uniqueSet = new Set(loveQuotes);
    expect(uniqueSet.size).toBe(loveQuotes.length);
  });

  it('每条情话长度应在合理范围内（2-100字）', () => {
    for (const quote of loveQuotes) {
      expect(quote.length).toBeGreaterThanOrEqual(2);
      expect(quote.length).toBeLessThanOrEqual(100);
    }
  });
});
