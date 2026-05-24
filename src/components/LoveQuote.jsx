import { useState, useEffect } from 'react';
import loveQuotes from '../data/loveQuotes';

/**
 * 情话弹窗组件
 * 从下方滑入显示一句随机情话，3秒后自动消失
 * @param {Object} props
 * @param {boolean} props.show - 是否显示
 * @param {Function} props.onHide - 消失后的回调
 */
export default function LoveQuote({ show, onHide }) {
  const [quote, setQuote] = useState('');
  const [exiting, setExiting] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      // 随机选取一句情话
      const randomIndex = Math.floor(Math.random() * loveQuotes.length);
      setQuote(loveQuotes[randomIndex]);
      setExiting(false);
      setVisible(true);

      // 2.7秒后开始退出动画
      const exitTimer = setTimeout(() => {
        setExiting(true);
      }, 2700);

      // 3秒后完全消失
      const hideTimer = setTimeout(() => {
        setVisible(false);
        setExiting(false);
        onHide?.();
      }, 3000);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [show, onHide]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center pb-24 pointer-events-none">
      <div
        className={`
          glass-card px-8 py-5 max-w-sm mx-4 text-center
          ${exiting ? 'quote-exit' : 'quote-enter'}
        `}
        style={{
          background: 'rgba(255, 255, 255, 0.5)',
          boxShadow: '0 8px 32px rgba(255, 107, 107, 0.2)',
        }}
      >
        <p className="text-love-400 text-lg leading-relaxed font-cute">
          💕 {quote}
        </p>
      </div>
    </div>
  );
}
