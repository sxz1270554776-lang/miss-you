import { useState } from 'react';

/**
 * 想念按钮组件
 * 大号心形按钮，点击时有缩放和红色波纹动画
 * @param {Object} props
 * @param {Function} props.onClick - 点击回调
 * @param {string} props.label - 按钮标签（如"想小林了"）
 */
export default function MissButton({ onClick, label = '想你了' }) {
  const [ripples, setRipples] = useState([]);
  const [pressing, setPressing] = useState(false);

  /**
   * 处理点击事件，生成波纹效果
   * @param {React.MouseEvent} e
   */
  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples((prev) => [...prev, { id, x, y }]);
    setPressing(true);

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 600);

    setTimeout(() => {
      setPressing(false);
    }, 150);

    onClick?.();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={handleClick}
        className={`
          miss-btn
          relative
          w-36 h-36
          rounded-full
          bg-gradient-to-br from-love-300 to-love-500
          shadow-lg shadow-love-200
          flex items-center justify-center
          transition-all duration-150
          hover:shadow-xl hover:shadow-love-300
          focus:outline-none focus:ring-4 focus:ring-love-200
          active:scale-90
          ${pressing ? 'scale-95' : ''}
        `}
        style={{
          background: 'linear-gradient(135deg, #FFB4B4, #FF6B6B, #FF4757)',
        }}
      >
        {/* 波纹效果 */}
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="ripple-circle"
            style={{
              left: ripple.x - 10,
              top: ripple.y - 10,
              width: 20,
              height: 20,
            }}
          />
        ))}

        {/* 心跳动画的心形图标 */}
        <span
          className={`text-5xl ${pressing ? '' : 'animate-heartbeat'}`}
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
        >
          ❤️
        </span>
      </button>

      <span className="text-love-500 text-xl font-cute tracking-wider">
        {label}
      </span>
    </div>
  );
}
