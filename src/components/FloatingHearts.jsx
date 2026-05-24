import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * 浮动爱心动画组件
 * 在背景中持续生成漂浮上升的爱心粒子
 * @param {Object} props
 * @param {boolean} props.active - 是否激活动画（点击时额外生成）
 */
export default function FloatingHearts({ active = false }) {
  const [hearts, setHearts] = useState([]);
  const nextId = useRef(0);
  const maxHearts = 30;

  /**
   * 生成一个爱心粒子
   * @param {boolean} isClick - 是否由点击触发
   */
  const spawnHeart = useCallback((isClick = false) => {
    const id = nextId.current++;
    const heartSymbols = ['❤️', '💕', '💖', '💗', '💓', '💘', '💝', '🩷', '🤍', '🩵'];
    const heart = {
      id,
      symbol: heartSymbols[Math.floor(Math.random() * heartSymbols.length)],
      left: Math.random() * 100,
      size: isClick ? 28 + Math.random() * 20 : 16 + Math.random() * 24,
      delay: isClick ? 0 : Math.random() * 2,
      duration: isClick ? 3 + Math.random() * 2 : 5 + Math.random() * 4,
    };

    setHearts((prev) => {
      const updated = [...prev, heart];
      // 限制最大数量
      if (updated.length > maxHearts) {
        return updated.slice(-maxHearts);
      }
      return updated;
    });
  }, []);

  // 背景持续生成爱心
  useEffect(() => {
    const interval = setInterval(() => {
      spawnHeart(false);
    }, 2000);

    // 初始生成几个
    for (let i = 0; i < 5; i++) {
      setTimeout(() => spawnHeart(false), i * 300);
    }

    return () => clearInterval(interval);
  }, [spawnHeart]);

  // 点击时额外生成多个爱心
  useEffect(() => {
    if (active) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => spawnHeart(true), i * 80);
      }
    }
  }, [active, spawnHeart]);

  // 清理已消失的爱心
  useEffect(() => {
    const cleanup = setInterval(() => {
      setHearts((prev) => {
        const now = Date.now();
        return prev.filter((h) => !h.removed);
      });
    }, 6000);
    return () => clearInterval(cleanup);
  }, []);

  const handleAnimationEnd = useCallback((id) => {
    setHearts((prev) => prev.filter((h) => h.id !== id));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((heart) => (
        <div
          key={heart.id}
          className="heart-particle"
          style={{
            left: `${heart.left}%`,
            bottom: '-40px',
            fontSize: `${heart.size}px`,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
          }}
          onAnimationEnd={() => handleAnimationEnd(heart.id)}
        >
          {heart.symbol}
        </div>
      ))}
    </div>
  );
}
