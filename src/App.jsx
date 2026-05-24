import { useState, useEffect, useCallback, useRef } from 'react';
import IdentitySelector from './components/IdentitySelector';
import MissButton from './components/MissButton';
import LoveQuote from './components/LoveQuote';
import FloatingHearts from './components/FloatingHearts';
import CounterDisplay from './components/CounterDisplay';
import CountdownWidget from './components/CountdownWidget';
import SettingsPanel from './components/SettingsPanel';
import {
  createRoom,
  joinRoom,
  fetchRoomData,
  recordMiss,
  saveLocalIdentity,
  loadLocalIdentity,
  saveLocalRoomCode,
  loadLocalRoomCode,
  saveLocalName,
  loadLocalName,
  saveLocalBg,
  loadLocalBg,
  saveLocalCountdowns,
  loadLocalCountdowns,
} from './services/gistSync';

/**
 * 预设背景样式映射
 */
const PRESET_BG_STYLES = {
  default: 'linear-gradient(135deg, #ffdee9 0%, #f0e6ff 50%, #b5fffc 100%)',
  'pink-purple': 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
  'blue-green': 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
  'warm-orange': 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'mint-green': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
};

/**
 * 主应用组件
 * 管理全局状态：身份、房间、计数、昵称、背景、倒计时、情话弹窗等
 */
export default function App() {
  // 身份与房间状态
  const [identity, setIdentity] = useState(null); // 'a' | 'b' | null
  const [roomCode, setRoomCode] = useState(null);
  const [isReady, setIsReady] = useState(false);

  // 数据状态
  const [myCount, setMyCount] = useState(0);
  const [otherCount, setOtherCount] = useState(0);
  const [otherLastClick, setOtherLastClick] = useState(null);

  // 昵称状态
  const [myName, setMyName] = useState('我');
  const [otherName, setOtherName] = useState('Ta');

  // 背景状态
  const [currentBg, setCurrentBg] = useState('default');

  // 倒计时状态
  const [countdowns, setCountdowns] = useState([]);

  // UI 状态
  const [showQuote, setShowQuote] = useState(false);
  const [heartActive, setHeartActive] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pollTimer = useRef(null);

  /**
   * 尝试从 localStorage 恢复之前的会话
   */
  useEffect(() => {
    const savedRoom = loadLocalRoomCode();
    const savedIdentity = savedRoom ? loadLocalIdentity(savedRoom) : null;

    if (savedRoom && savedIdentity) {
      setRoomCode(savedRoom);
      setIdentity(savedIdentity);
      setIsReady(true);

      // 恢复昵称
      const savedMyName = loadLocalName(savedRoom, savedIdentity);
      const otherIdentity = savedIdentity === 'a' ? 'b' : 'a';
      const savedOtherName = loadLocalName(savedRoom, otherIdentity);
      if (savedMyName) setMyName(savedMyName);
      if (savedOtherName) setOtherName(savedOtherName);

      // 恢复背景
      const savedBg = loadLocalBg(savedRoom);
      if (savedBg) setCurrentBg(savedBg);

      // 恢复倒计时
      const savedCountdowns = loadLocalCountdowns(savedRoom);
      if (savedCountdowns.length > 0) setCountdowns(savedCountdowns);
    }
  }, []);

  /**
   * 初始化数据加载
   */
  useEffect(() => {
    if (!isReady || !roomCode || !identity) return;

    const loadInitialData = async () => {
      const data = await fetchRoomData(roomCode);
      if (data) {
        setMyCount(data[identity]?.count ?? 0);
        setOtherCount(data[identity === 'a' ? 'b' : 'a']?.count ?? 0);
        setOtherLastClick(data[identity === 'a' ? 'b' : 'a']?.lastClick ?? null);
      }
    };

    loadInitialData();
  }, [isReady, roomCode, identity]);

  /**
   * 轮询对方数据（每5秒）
   */
  useEffect(() => {
    if (!isReady || !roomCode || !identity) return;

    const poll = async () => {
      const data = await fetchRoomData(roomCode);
      if (data) {
        const otherIdentity = identity === 'a' ? 'b' : 'a';
        setOtherCount(data[otherIdentity]?.count ?? 0);
        setOtherLastClick(data[otherIdentity]?.lastClick ?? null);
        // 同步己方数据（防止本地状态偏移）
        setMyCount(data[identity]?.count ?? 0);
      }
    };

    pollTimer.current = setInterval(poll, 5000);
    return () => {
      if (pollTimer.current) {
        clearInterval(pollTimer.current);
      }
    };
  }, [isReady, roomCode, identity]);

  /**
   * 处理身份选择
   * @param {string} selectedIdentity - 'a' 或 'b'
   * @param {string|null} existingRoomCode - 已有房间码（加入房间时）
   * @param {string} nickname - 用户自定义昵称
   */
  const handleIdentitySelect = useCallback((selectedIdentity, existingRoomCode, nickname) => {
    let code;

    if (existingRoomCode) {
      // 加入房间
      joinRoom(existingRoomCode);
      code = existingRoomCode;
    } else {
      // 创建房间
      code = createRoom();
    }

    setRoomCode(code);
    setIdentity(selectedIdentity);
    setIsReady(true);

    // 设置昵称
    const finalNickname = nickname || (selectedIdentity === 'a' ? '我' : 'Ta');
    setMyName(finalNickname);
    saveLocalName(code, selectedIdentity, finalNickname);

    // 持久化
    saveLocalIdentity(code, selectedIdentity);
    saveLocalRoomCode(code);
  }, []);

  /**
   * 处理想念按钮点击
   */
  const handleMissClick = useCallback(async () => {
    if (isClicking || !roomCode || !identity) return;

    setIsClicking(true);

    // 立即更新本地计数（乐观更新）
    const newCount = myCount + 1;
    setMyCount(newCount);

    // 触发动画
    setHeartActive(true);
    setShowQuote(true);

    // 异步同步到"远端"
    try {
      const result = await recordMiss(roomCode, identity);
      if (result) {
        // 用远端数据校准
        setMyCount(result[identity]?.count ?? newCount);
        setOtherCount(result[identity === 'a' ? 'b' : 'a']?.count ?? otherCount);
        setOtherLastClick(result[identity === 'a' ? 'b' : 'a']?.lastClick ?? otherLastClick);
      }
    } catch (err) {
      console.error('同步失败:', err);
    }

    // 动画重置
    setTimeout(() => {
      setHeartActive(false);
      setShowQuote(false);
      setIsClicking(false);
    }, 3100);
  }, [isClicking, roomCode, identity, myCount, otherCount, otherLastClick]);

  /**
   * 情话弹窗消失回调
   */
  const handleQuoteHide = useCallback(() => {
    // 由 setTimeout 控制，无需额外操作
  }, []);

  /**
   * 复制房间码到剪贴板
   */
  const handleCopyRoomCode = useCallback(() => {
    if (roomCode) {
      navigator.clipboard?.writeText(roomCode).catch(() => {
        // fallback: 不可用时忽略
      });
    }
  }, [roomCode]);

  /**
   * 处理昵称修改
   * @param {string} targetIdentity - 要修改的身份 'a' | 'b'
   * @param {string} newName - 新昵称
   */
  const handleNameChange = useCallback((targetIdentity, newName) => {
    if (!roomCode) return;

    if (targetIdentity === identity) {
      setMyName(newName);
    } else {
      setOtherName(newName);
    }
    saveLocalName(roomCode, targetIdentity, newName);
  }, [roomCode, identity]);

  /**
   * 处理背景更换
   * @param {string} bgValue - 背景值（预设 key 或 base64 图片）
   */
  const handleBgChange = useCallback((bgValue) => {
    setCurrentBg(bgValue);
    if (roomCode) {
      saveLocalBg(roomCode, bgValue);
    }
  }, [roomCode]);

  /**
   * 处理倒计时更新
   * @param {Array} newCountdowns - 新的倒计时列表
   */
  const handleCountdownsUpdate = useCallback((newCountdowns) => {
    setCountdowns(newCountdowns);
    if (roomCode) {
      saveLocalCountdowns(roomCode, newCountdowns);
    }
  }, [roomCode]);

  /**
   * 获取背景样式
   * @returns {Object} 背景样式对象
   */
  const getBackgroundStyle = () => {
    if (!currentBg || currentBg === 'default') {
      return { background: PRESET_BG_STYLES.default };
    }
    // 预设背景
    if (PRESET_BG_STYLES[currentBg]) {
      return { background: PRESET_BG_STYLES[currentBg] };
    }
    // 自定义图片背景（base64）
    if (currentBg.startsWith('data:')) {
      return {
        backgroundImage: `url(${currentBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      };
    }
    return { background: PRESET_BG_STYLES.default };
  };

  /**
   * 是否使用自定义图片背景
   */
  const isCustomImageBg = currentBg && currentBg.startsWith('data:');

  // 未选择身份，显示身份选择页面
  if (!isReady) {
    return <IdentitySelector onSelect={handleIdentitySelect} />;
  }

  // 主界面 - 根据身份确定显示昵称
  const myLabel = myName || (identity === 'a' ? '我' : 'Ta');
  const otherLabel = otherName || (identity === 'a' ? 'Ta' : '我');

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between p-6 relative overflow-hidden"
      style={getBackgroundStyle()}
    >
      {/* 自定义图片背景遮罩 */}
      {isCustomImageBg && (
        <div className="fixed inset-0 bg-black/30 z-0" />
      )}

      {/* 浮动爱心背景 */}
      <FloatingHearts active={heartActive} />

      {/* 顶部：房间码 + 设置按钮 */}
      <div className="w-full max-w-lg text-center relative z-10 pt-4">
        <div className="glass-card inline-flex items-center gap-3 px-6 py-3">
          <span className="text-love-400 font-cute text-sm">房间：</span>
          <span
            className="text-love-500 font-cute text-xl tracking-widest cursor-pointer hover:text-love-600 transition-colors"
            onClick={handleCopyRoomCode}
            title="点击复制房间码"
          >
            {roomCode}
          </span>
          <button
            onClick={handleCopyRoomCode}
            className="text-love-300 hover:text-love-500 text-sm transition-colors"
            title="复制"
          >
            📋
          </button>
        </div>

        {/* 设置齿轮按钮 */}
        <button
          onClick={() => setSettingsOpen(true)}
          className="absolute right-0 top-4 w-9 h-9 flex items-center justify-center rounded-full bg-white/30 hover:bg-white/50 transition-colors text-love-400 hover:text-love-500"
          title="设置"
        >
          ⚙️
        </button>
      </div>

      {/* 中间：计数展示 */}
      <div className="relative z-10 flex-shrink-0">
        <CounterDisplay
          myCount={myCount}
          otherCount={otherCount}
          myLabel={myLabel}
          otherLabel={otherLabel}
          otherLastClick={otherLastClick}
        />
      </div>

      {/* 倒计时区域 */}
      <div className="relative z-10 w-full">
        <CountdownWidget
          countdowns={countdowns}
          onUpdate={handleCountdownsUpdate}
        />
      </div>

      {/* 底部：想念按钮 */}
      <div className="relative z-10 pb-10">
        <MissButton onClick={handleMissClick} label={`想${otherLabel}了`} />

        {/* 总计 */}
        <div className="text-center mt-4">
          <span className="text-love-300 font-cute text-sm">
            💕 你们一共想念了对方 <span className="text-love-500 font-bold">{myCount + otherCount}</span> 次
          </span>
        </div>
      </div>

      {/* 情话弹窗 */}
      <LoveQuote show={showQuote} onHide={handleQuoteHide} />

      {/* 设置面板 */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        myName={myName}
        otherName={otherName}
        onNameChange={handleNameChange}
        currentBg={currentBg}
        onBgChange={handleBgChange}
      />
    </div>
  );
}
