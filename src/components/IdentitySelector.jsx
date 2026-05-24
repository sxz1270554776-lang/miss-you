import { useState } from 'react';

/**
 * 身份选择页面组件
 * 进入应用时选择"我"或"Ta"身份，支持创建/加入房间
 * 选择身份后增加昵称输入步骤
 * @param {Object} props
 * @param {Function} props.onSelect - 选择身份后的回调 (identity, roomCode, nickname) => void
 */
export default function IdentitySelector({ onSelect }) {
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [roomCode, setRoomCode] = useState('');
  const [hoveredIdentity, setHoveredIdentity] = useState(null);
  const [selectedIdentity, setSelectedIdentity] = useState(null); // 已选身份，进入昵称步骤
  const [nickname, setNickname] = useState('');

  /**
   * 处理身份点击，进入昵称输入步骤
   * @param {string} identity - 'a' 或 'b'
   */
  const handleIdentityClick = (identity) => {
    setSelectedIdentity(identity);
  };

  /**
   * 确认昵称并完成选择
   */
  const handleConfirmNickname = () => {
    const finalName = nickname.trim() || (selectedIdentity === 'a' ? '我' : 'Ta');
    if (mode === 'create') {
      onSelect(selectedIdentity, null, finalName);
    } else if (mode === 'join') {
      const code = roomCode.toUpperCase().trim();
      if (code.length === 6) {
        onSelect(selectedIdentity, code, finalName);
      }
    }
  };

  /**
   * 从昵称步骤返回身份选择
   */
  const handleBackToIdentity = () => {
    setSelectedIdentity(null);
    setNickname('');
  };

  // 模式选择页面
  if (!mode) {
    return (
      <div className="min-h-screen romantic-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* 背景装饰爱心 */}
        <div className="absolute top-10 left-10 text-6xl opacity-20 animate-float">💕</div>
        <div className="absolute bottom-20 right-10 text-5xl opacity-15 animate-float" style={{ animationDelay: '1s' }}>💖</div>
        <div className="absolute top-1/3 right-1/4 text-4xl opacity-10 animate-float" style={{ animationDelay: '2s' }}>💗</div>

        <div className="glass-card p-10 max-w-md w-full text-center relative z-10">
          <h1 className="text-4xl font-cute text-love-500 mb-3">思念传递 💕</h1>
          <p className="text-love-400 font-cute mb-8 text-lg">每一次想念，都值得被记住</p>

          <div className="flex flex-col gap-4">
            <button
              onClick={() => setMode('create')}
              className="w-full py-4 px-6 rounded-2xl font-cute text-xl text-white
                bg-gradient-to-r from-love-300 to-love-500
                hover:from-love-400 hover:to-love-600
                shadow-lg shadow-love-200 hover:shadow-xl hover:shadow-love-300
                transition-all duration-300 hover:-translate-y-1
                focus:outline-none focus:ring-4 focus:ring-love-200"
            >
              🏠 创建房间
            </button>

            <button
              onClick={() => setMode('join')}
              className="w-full py-4 px-6 rounded-2xl font-cute text-xl text-love-500
                bg-white/40 hover:bg-white/60
                border-2 border-love-200 hover:border-love-300
                shadow-lg shadow-love-100 hover:shadow-xl
                transition-all duration-300 hover:-translate-y-1
                focus:outline-none focus:ring-4 focus:ring-love-100"
            >
              🚪 加入房间
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 加入房间 - 输入房间码
  if (mode === 'join' && !roomCode.trim()) {
    return (
      <div className="min-h-screen romantic-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="glass-card p-10 max-w-md w-full text-center relative z-10">
          <button
            onClick={() => setMode(null)}
            className="absolute top-4 left-4 text-love-300 hover:text-love-500 transition-colors text-2xl"
          >
            ←
          </button>

          <h2 className="text-3xl font-cute text-love-500 mb-6">输入房间码 🚪</h2>

          <input
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="请输入6位房间码"
            className="room-input w-full text-center text-2xl tracking-widest mb-6"
            maxLength={6}
          />

          <button
            onClick={() => {
              if (roomCode.trim().length === 6) {
                // 进入身份选择
                setMode('join-ready');
              }
            }}
            disabled={roomCode.trim().length !== 6}
            className={`
              w-full py-3 px-6 rounded-2xl font-cute text-lg
              transition-all duration-300
              ${roomCode.trim().length === 6
                ? 'bg-gradient-to-r from-love-300 to-love-500 text-white shadow-lg hover:shadow-xl hover:-translate-y-1'
                : 'bg-love-100 text-love-300 cursor-not-allowed'
              }
            `}
          >
            下一步 →
          </button>
        </div>
      </div>
    );
  }

  // 昵称输入步骤
  if (selectedIdentity) {
    const identityLabel = selectedIdentity === 'a' ? '我' : 'Ta';
    const identityEmoji = selectedIdentity === 'a' ? '🧑' : '👩';

    return (
      <div className="min-h-screen romantic-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-10 right-10 text-5xl opacity-15 animate-float">🩷</div>

        <div className="glass-card p-10 max-w-md w-full text-center relative z-10">
          <button
            onClick={handleBackToIdentity}
            className="absolute top-4 left-4 text-love-300 hover:text-love-500 transition-colors text-2xl"
          >
            ←
          </button>

          <div className="text-5xl mb-4">{identityEmoji}</div>
          <h2 className="text-2xl font-cute text-love-500 mb-2">给自己起个昵称吧 ✨</h2>
          <p className="text-love-300 font-cute text-sm mb-6">
            你选择了「{identityLabel}」的身份
          </p>

          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value.slice(0, 8))}
            placeholder="输入昵称（最多8个字）"
            className="room-input w-full text-center text-xl mb-4"
            maxLength={8}
            autoFocus
          />

          <p className="text-love-200 font-cute text-xs mb-6">
            不输入则使用默认昵称「{identityLabel}」
          </p>

          <button
            onClick={handleConfirmNickname}
            className="w-full py-3 px-6 rounded-2xl font-cute text-lg text-white
              bg-gradient-to-r from-love-300 to-love-500
              hover:from-love-400 hover:to-love-600
              shadow-lg shadow-love-200 hover:shadow-xl
              transition-all duration-300 hover:-translate-y-1
              focus:outline-none focus:ring-4 focus:ring-love-200"
          >
            开始思念之旅 💕
          </button>
        </div>
      </div>
    );
  }

  // 身份选择页面
  return (
    <div className="min-h-screen romantic-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-10 right-10 text-5xl opacity-15 animate-float">🩷</div>
      <div className="absolute bottom-16 left-8 text-4xl opacity-10 animate-float" style={{ animationDelay: '1.5s' }}>💝</div>

      <div className="max-w-md w-full text-center relative z-10">
        {mode === 'create' && (
          <h2 className="text-3xl font-cute text-love-500 mb-2">选择你的身份 💕</h2>
        )}
        {mode === 'join-ready' && (
          <>
            <h2 className="text-3xl font-cute text-love-500 mb-2">选择你的身份 💕</h2>
            <p className="text-love-300 font-cute mb-4">房间码：{roomCode}</p>
          </>
        )}
        <p className="text-love-400 font-cute mb-8">你们各选一个，开启思念之旅</p>

        <div className="flex gap-6">
          {/* 身份 A - "我" */}
          <div
            onClick={() => handleIdentityClick('a')}
            onMouseEnter={() => setHoveredIdentity('a')}
            onMouseLeave={() => setHoveredIdentity(null)}
            className={`
              identity-card glass-card flex-1 p-8 text-center cursor-pointer
              ${hoveredIdentity === 'a' ? 'ring-4 ring-love-300' : ''}
            `}
          >
            <div className="text-6xl mb-4">🧑</div>
            <div className="text-2xl font-cute text-love-500 mb-2">我</div>
            <div className="text-sm font-cute text-love-300">这是我的身份</div>
          </div>

          {/* 身份 B - "Ta" */}
          <div
            onClick={() => handleIdentityClick('b')}
            onMouseEnter={() => setHoveredIdentity('b')}
            onMouseLeave={() => setHoveredIdentity(null)}
            className={`
              identity-card glass-card flex-1 p-8 text-center cursor-pointer
              ${hoveredIdentity === 'b' ? 'ring-4 ring-love-300' : ''}
            `}
          >
            <div className="text-6xl mb-4">👩</div>
            <div className="text-2xl font-cute text-love-500 mb-2">Ta</div>
            <div className="text-sm font-cute text-love-300">这是Ta的身份</div>
          </div>
        </div>

        <button
          onClick={() => {
            setMode(null);
            setRoomCode('');
          }}
          className="mt-6 text-love-300 hover:text-love-500 font-cute transition-colors"
        >
          ← 返回
        </button>
      </div>
    </div>
  );
}
