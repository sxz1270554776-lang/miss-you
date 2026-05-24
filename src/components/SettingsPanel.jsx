import { useState, useRef, useEffect } from 'react';
import { compressImageToBase64 } from '../services/gistSync';

/**
 * 预设背景选项
 */
const PRESET_BACKGROUNDS = [
  {
    key: 'default',
    name: '默认粉紫',
    style: 'linear-gradient(135deg, #ffdee9 0%, #f0e6ff 50%, #b5fffc 100%)',
  },
  {
    key: 'pink-purple',
    name: '粉紫梦幻',
    style: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
  },
  {
    key: 'blue-green',
    name: '蓝绿清新',
    style: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
  },
  {
    key: 'warm-orange',
    name: '暖橙夕阳',
    style: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  },
  {
    key: 'mint-green',
    name: '薄荷绿意',
    style: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  },
];

/**
 * 设置面板组件
 * 从右侧滑入的抽屉式面板，包含昵称修改、背景更换、倒计时管理
 * @param {Object} props
 * @param {boolean} props.open - 是否打开面板
 * @param {Function} props.onClose - 关闭面板回调
 * @param {string} props.myName - 我的昵称
 * @param {string} props.otherName - 对方昵称
 * @param {Function} props.onNameChange - 昵称修改回调 (identity, newName) => void
 * @param {string} props.currentBg - 当前背景值
 * @param {Function} props.onBgChange - 背景修改回调 (bgValue) => void
 */
export default function SettingsPanel({
  open = false,
  onClose,
  myName = '我',
  otherName = 'Ta',
  onNameChange,
  currentBg = 'default',
  onBgChange,
}) {
  const [editMyName, setEditMyName] = useState(myName);
  const [editOtherName, setEditOtherName] = useState(otherName);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // 打开面板时同步昵称
  useEffect(() => {
    if (open) {
      setEditMyName(myName);
      setEditOtherName(otherName);
    }
  }, [open, myName, otherName]);

  /**
   * 保存昵称修改
   */
  const handleSaveNames = () => {
    if (onNameChange) {
      onNameChange('a', editMyName.trim() || '我');
      onNameChange('b', editOtherName.trim() || 'Ta');
    }
    onClose?.();
  };

  /**
   * 选择预设背景
   * @param {string} key - 预设背景 key
   */
  const handleSelectPreset = (key) => {
    if (onBgChange) {
      onBgChange(key);
    }
  };

  /**
   * 处理图片上传
   * @param {React.ChangeEvent} e - 文件选择事件
   */
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 校验文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    // 校验文件大小（最大 10MB 原始文件）
    if (file.size > 10 * 1024 * 1024) {
      alert('图片太大，请选择 10MB 以内的图片');
      return;
    }

    setUploading(true);
    try {
      const base64 = await compressImageToBase64(file, 1200, 0.7);
      if (onBgChange) {
        onBgChange(base64);
      }
    } catch (err) {
      console.error('图片压缩失败:', err);
      alert('图片处理失败，请重试');
    } finally {
      setUploading(false);
      // 重置 input 以便再次选择同一文件
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  /**
   * 判断当前背景是否被选中
   * @param {string} key - 预设背景 key
   * @returns {boolean}
   */
  const isPresetActive = (key) => {
    return currentBg === key;
  };

  return (
    <>
      {/* 半透明遮罩 */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* 抽屉面板 */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] z-50 settings-drawer transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full overflow-y-auto p-6">
          {/* 关闭按钮 */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-cute text-love-500">设置 ⚙️</h2>
            <button
              onClick={onClose}
              className="text-love-300 hover:text-love-500 text-2xl transition-colors leading-none"
            >
              ✕
            </button>
          </div>

          {/* 昵称修改 */}
          <div className="mb-8">
            <h3 className="text-base font-cute text-love-400 mb-3">🏷️ 修改昵称</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-cute text-love-300 mb-1 block">我的昵称</label>
                <input
                  type="text"
                  value={editMyName}
                  onChange={(e) => setEditMyName(e.target.value.slice(0, 8))}
                  className="room-input w-full text-sm py-2 px-3"
                  maxLength={8}
                  placeholder="输入昵称"
                />
              </div>
              <div>
                <label className="text-xs font-cute text-love-300 mb-1 block">对方昵称</label>
                <input
                  type="text"
                  value={editOtherName}
                  onChange={(e) => setEditOtherName(e.target.value.slice(0, 8))}
                  className="room-input w-full text-sm py-2 px-3"
                  maxLength={8}
                  placeholder="输入昵称"
                />
              </div>
              <button
                onClick={handleSaveNames}
                className="w-full py-2 rounded-xl font-cute text-sm text-white bg-love-400 hover:bg-love-500 transition-colors"
              >
                保存昵称
              </button>
            </div>
          </div>

          {/* 背景更换 */}
          <div className="mb-8">
            <h3 className="text-base font-cute text-love-400 mb-3">🎨 更换背景</h3>

            {/* 预设背景 */}
            <div className="space-y-2 mb-4">
              {PRESET_BACKGROUNDS.map((bg) => (
                <button
                  key={bg.key}
                  onClick={() => handleSelectPreset(bg.key)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                    isPresetActive(bg.key)
                      ? 'ring-2 ring-love-400 bg-white/40'
                      : 'bg-white/20 hover:bg-white/30'
                  }`}
                >
                  {/* 背景预览圆 */}
                  <div
                    className="w-8 h-8 rounded-full flex-shrink-0 border border-white/50"
                    style={{ background: bg.style }}
                  />
                  <span className="text-sm font-cute text-love-500">{bg.name}</span>
                  {isPresetActive(bg.key) && (
                    <span className="ml-auto text-love-400 text-sm">✓</span>
                  )}
                </button>
              ))}
            </div>

            {/* 上传自定义背景 */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className={`w-full py-2 rounded-xl font-cute text-sm transition-colors ${
                uploading
                  ? 'bg-love-100 text-love-300 cursor-not-allowed'
                  : 'bg-white/30 text-love-500 hover:bg-white/50 border border-love-200'
              }`}
            >
              {uploading ? '处理中...' : '📷 上传自定义背景'}
            </button>

            {/* 当前使用自定义图片时显示提示 */}
            {currentBg && currentBg.startsWith('data:') && (
              <div className="mt-2 text-center">
                <span className="text-xs font-cute text-love-300">当前使用自定义背景</span>
                <button
                  onClick={() => handleSelectPreset('default')}
                  className="ml-2 text-xs font-cute text-love-400 hover:text-love-500 transition-colors"
                >
                  恢复默认
                </button>
              </div>
            )}
          </div>

          {/* 关于 */}
          <div className="text-center">
            <p className="text-xs font-cute text-love-200">思念传递 v2.0 💕</p>
          </div>
        </div>
      </div>
    </>
  );
}
