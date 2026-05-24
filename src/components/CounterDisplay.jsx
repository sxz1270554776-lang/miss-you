import { useState, useEffect, useRef } from 'react';

/**
 * 计数展示组件
 * 展示双方的想念次数，数字变化时有红色缩放弹跳效果
 * @param {Object} props
 * @param {number} props.myCount - 我的想念次数
 * @param {number} props.otherCount - 对方的想念次数
 * @param {string} props.myLabel - 我的标签（自定义昵称）
 * @param {string} props.otherLabel - 对方的标签（自定义昵称）
 * @param {string|null} props.otherLastClick - 对方最后点击时间
 */
export default function CounterDisplay({
  myCount = 0,
  otherCount = 0,
  myLabel = '我',
  otherLabel = 'Ta',
  otherLastClick = null,
}) {
  const [myBouncing, setMyBouncing] = useState(false);
  const [otherBouncing, setOtherBouncing] = useState(false);
  const prevMyCount = useRef(myCount);
  const prevOtherCount = useRef(otherCount);

  // 我的计数变化时触发弹跳动画
  useEffect(() => {
    if (myCount !== prevMyCount.current) {
      setMyBouncing(true);
      const timer = setTimeout(() => setMyBouncing(false), 500);
      prevMyCount.current = myCount;
      return () => clearTimeout(timer);
    }
  }, [myCount]);

  // 对方计数变化时触发弹跳动画
  useEffect(() => {
    if (otherCount !== prevOtherCount.current) {
      setOtherBouncing(true);
      const timer = setTimeout(() => setOtherBouncing(false), 500);
      prevOtherCount.current = otherCount;
      return () => clearTimeout(timer);
    }
  }, [otherCount]);

  /**
   * 格式化时间显示
   * @param {string|null} isoString - ISO 时间字符串
   * @returns {string} 格式化后的时间
   */
  const formatTime = (isoString) => {
    if (!isoString) return '还没有哦~';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now - date;
      const diffMin = Math.floor(diffMs / 60000);

      if (diffMin < 1) return '刚刚';
      if (diffMin < 60) return `${diffMin}分钟前`;

      const diffHour = Math.floor(diffMin / 60);
      if (diffHour < 24) return `${diffHour}小时前`;

      const diffDay = Math.floor(diffHour / 24);
      if (diffDay < 7) return `${diffDay}天前`;

      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '还没有哦~';
    }
  };

  return (
    <div className="flex items-center justify-center gap-6 w-full max-w-lg">
      {/* 我的计数 */}
      <div className="glass-card flex-1 p-5 text-center">
        <div className="text-love-400 text-sm font-cute mb-1">{myLabel}</div>
        <div className={`text-4xl font-cute text-love-500 ${myBouncing ? 'number-bounce' : ''}`}>
          {myCount}
        </div>
        <div className="text-love-300 text-xs font-cute mt-1">次想念</div>
      </div>

      {/* 中间爱心分隔 */}
      <div className="text-3xl animate-heartbeat">💕</div>

      {/* 对方计数 */}
      <div className="glass-card flex-1 p-5 text-center">
        <div className="text-love-400 text-sm font-cute mb-1">{otherLabel}</div>
        <div className={`text-4xl font-cute text-love-500 ${otherBouncing ? 'number-bounce' : ''}`}>
          {otherCount}
        </div>
        <div className="text-love-300 text-xs font-cute mt-1">次想念</div>
        <div className="text-love-200 text-xs font-cute mt-2">
          最近：{formatTime(otherLastClick)}
        </div>
      </div>
    </div>
  );
}
