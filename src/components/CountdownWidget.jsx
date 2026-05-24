import { useState, useRef, useEffect } from 'react';

/**
 * 倒计时组件
 * 支持添加多个重要日期，横向滚动排列，玻璃态卡片风格
 * @param {Object} props
 * @param {Array} props.countdowns - 倒计时数据数组 [{id, name, date}]
 * @param {Function} props.onUpdate - 更新倒计时列表的回调
 */
export default function CountdownWidget({ countdowns = [], onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDate, setNewDate] = useState('');
  const scrollContainerRef = useRef(null);

  /**
   * 计算距离目标日期的天数
   * @param {string} dateStr - 日期字符串 YYYY-MM-DD
   * @returns {{ days: number, isFuture: boolean }} 天数和是否为未来日期
   */
  const calcDays = (dateStr) => {
    try {
      const target = new Date(dateStr);
      const today = new Date();
      // 去掉时间部分，只比较日期
      target.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      const diffMs = target.getTime() - today.getTime();
      const days = Math.round(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
      const isFuture = diffMs > 0;
      return { days, isFuture };
    } catch {
      return { days: 0, isFuture: true };
    }
  };

  /**
   * 添加新倒计时
   */
  const handleAdd = () => {
    const name = newName.trim();
    const date = newDate;
    if (!name || !date) return;

    const newCountdown = {
      id: Date.now().toString(),
      name,
      date,
    };

    onUpdate([...countdowns, newCountdown]);
    setNewName('');
    setNewDate('');
    setShowAddForm(false);
  };

  /**
   * 删除倒计时
   * @param {string} id - 倒计时ID
   */
  const handleDelete = (id) => {
    onUpdate(countdowns.filter((c) => c.id !== id));
    setEditingId(null);
  };

  /**
   * 进入编辑模式
   * @param {Object} countdown - 倒计时对象
   */
  const startEdit = (countdown) => {
    setEditingId(countdown.id);
    setEditName(countdown.name);
    setEditDate(countdown.date);
  };

  /**
   * 保存编辑
   */
  const saveEdit = () => {
    if (!editName.trim() || !editDate) return;
    onUpdate(
      countdowns.map((c) =>
        c.id === editingId ? { ...c, name: editName.trim(), date: editDate } : c
      )
    );
    setEditingId(null);
    setEditName('');
    setEditDate('');
  };

  /**
   * 取消编辑
   */
  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditDate('');
  };

  // 滚动到最右侧（添加按钮后）
  useEffect(() => {
    if (showAddForm && scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [showAddForm]);

  // 没有倒计时且不在添加状态时，显示空状态提示
  if (countdowns.length === 0 && !showAddForm) {
    return (
      <div className="w-full max-w-lg mx-auto">
        <div className="glass-card p-4 text-center">
          <p className="text-love-300 font-cute text-sm mb-3">还没有重要日子哦~</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="text-love-400 hover:text-love-500 font-cute text-sm transition-colors"
          >
            + 添加一个重要日子
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto">
      <div
        ref={scrollContainerRef}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide countdown-scroll"
        style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
      >
        {/* 倒计时卡片列表 */}
        {countdowns.map((countdown) => {
          const { days, isFuture } = calcDays(countdown.date);
          const isEditing = editingId === countdown.id;

          if (isEditing) {
            return (
              <div
                key={countdown.id}
                className="glass-card p-4 min-w-[160px] flex-shrink-0"
              >
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value.slice(0, 10))}
                  className="room-input w-full text-sm mb-2 py-1 px-2"
                  placeholder="名称"
                  maxLength={10}
                  autoFocus
                />
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="room-input w-full text-sm mb-3 py-1 px-2"
                />
                <div className="flex gap-2">
                  <button
                    onClick={saveEdit}
                    className="flex-1 py-1 rounded-xl text-xs font-cute text-white bg-love-400 hover:bg-love-500 transition-colors"
                  >
                    保存
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="flex-1 py-1 rounded-xl text-xs font-cute text-love-400 bg-white/40 hover:bg-white/60 transition-colors"
                  >
                    取消
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={countdown.id}
              onClick={() => startEdit(countdown)}
              className="countdown-card glass-card p-4 min-w-[140px] flex-shrink-0 cursor-pointer hover:scale-105 transition-transform text-center"
              title="点击编辑"
            >
              <div className="text-love-400 text-xs font-cute mb-1 truncate">
                {countdown.name}
              </div>
              <div className="text-3xl font-cute text-love-500 leading-tight">
                {days}
              </div>
              <div className="text-love-300 text-xs font-cute">
                {isFuture ? `还有 ${days} 天` : `已经 ${days} 天`}
              </div>
            </div>
          );
        })}

        {/* 添加按钮 / 添加表单 */}
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="countdown-card glass-card p-4 min-w-[100px] flex-shrink-0 flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform"
          >
            <div className="text-2xl text-love-300">+</div>
            <div className="text-love-300 text-xs font-cute">添加</div>
          </button>
        ) : (
          <div className="glass-card p-4 min-w-[180px] flex-shrink-0">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value.slice(0, 10))}
              className="room-input w-full text-sm mb-2 py-1 px-2"
              placeholder="事件名称"
              maxLength={10}
              autoFocus
            />
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="room-input w-full text-sm mb-3 py-1 px-2"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                disabled={!newName.trim() || !newDate}
                className={`flex-1 py-1 rounded-xl text-xs font-cute transition-colors ${
                  newName.trim() && newDate
                    ? 'text-white bg-love-400 hover:bg-love-500'
                    : 'text-love-300 bg-love-100 cursor-not-allowed'
                }`}
              >
                添加
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewName('');
                  setNewDate('');
                }}
                className="flex-1 py-1 rounded-xl text-xs font-cute text-love-400 bg-white/40 hover:bg-white/60 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 编辑模式下的删除按钮 */}
      {editingId && (
        <div className="mt-2 text-center">
          <button
            onClick={() => handleDelete(editingId)}
            className="text-red-400 hover:text-red-500 font-cute text-xs transition-colors"
          >
            🗑️ 删除此倒计时
          </button>
        </div>
      )}
    </div>
  );
}
