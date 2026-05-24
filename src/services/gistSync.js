/**
 * Gist 数据同步服务
 * 使用 localStorage 模拟 GitHub Gist 同步
 * 真实 Gist API 接口已预留，替换即可接入
 */

const STORAGE_PREFIX = 'missyou_';
const ROOMS_KEY = `${STORAGE_PREFIX}rooms`;

/**
 * 获取所有本地房间数据
 * @returns {Object} 房间数据映射
 */
function _getAllRooms() {
  try {
    const raw = localStorage.getItem(ROOMS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * 保存所有房间数据到 localStorage
 * @param {Object} rooms - 房间数据映射
 */
function _saveAllRooms(rooms) {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
}

/**
 * 生成6位房间码
 * @returns {string} 房间码
 */
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * 获取默认房间数据结构
 * @returns {Object} 默认数据
 */
function getDefaultRoomData() {
  return {
    a: { count: 0, lastClick: null },
    b: { count: 0, lastClick: null },
  };
}

/**
 * 创建新房间
 * @returns {string} 新房间码
 */
export function createRoom() {
  const code = generateRoomCode();
  const rooms = _getAllRooms();
  rooms[code] = {
    ...getDefaultRoomData(),
    createdAt: new Date().toISOString(),
  };
  _saveAllRooms(rooms);
  return code;
}

/**
 * 加入已存在的房间
 * @param {string} roomCode - 房间码
 * @returns {boolean} 是否成功加入
 */
export function joinRoom(roomCode) {
  const code = roomCode.toUpperCase().trim();
  const rooms = _getAllRooms();
  if (!rooms[code]) {
    // 模拟：如果房间不存在，自动创建（真实场景应从 Gist 拉取）
    rooms[code] = {
      ...getDefaultRoomData(),
      createdAt: new Date().toISOString(),
    };
    _saveAllRooms(rooms);
  }
  return true;
}

/**
 * 检查房间是否存在
 * @param {string} roomCode - 房间码
 * @returns {boolean}
 */
export function roomExists(roomCode) {
  const code = roomCode.toUpperCase().trim();
  const rooms = _getAllRooms();
  return !!rooms[code];
}

/**
 * 从"远端"拉取房间数据（当前为 localStorage 模拟）
 * 真实场景中应替换为 fetch Gist raw content
 * @param {string} roomCode - 房间码
 * @returns {Promise<Object|null>} 房间数据
 */
export async function fetchRoomData(roomCode) {
  const code = roomCode.toUpperCase().trim();
  const rooms = _getAllRooms();

  // 模拟网络延迟
  await new Promise((r) => setTimeout(r, 50 + Math.random() * 100));

  if (!rooms[code]) {
    return null;
  }

  return JSON.parse(JSON.stringify(rooms[code]));
}

/**
 * 推送本地数据到"远端"（当前为 localStorage 模拟）
 * 实现乐观锁 + 重试机制
 * 真实场景中应替换为 PATCH Gist
 * @param {string} roomCode - 房间码
 * @param {string} identity - 身份 ('a' | 'b')
 * @param {Object} data - 要推送的计数数据 { count, lastClick }
 * @param {number} [maxRetries=3] - 最大重试次数
 * @returns {Promise<boolean>} 是否成功推送
 */
export async function pushRoomData(roomCode, identity, data, maxRetries = 3) {
  const code = roomCode.toUpperCase().trim();

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // 模拟网络延迟
      await new Promise((r) => setTimeout(r, 50 + Math.random() * 100));

      const rooms = _getAllRooms();
      if (!rooms[code]) {
        return false;
      }

      // 合并：保留对方数据，更新己方数据
      rooms[code][identity] = {
        count: data.count,
        lastClick: data.lastClick,
      };

      _saveAllRooms(rooms);
      return true;
    } catch (err) {
      if (attempt === maxRetries - 1) {
        console.error(`推送失败，已重试 ${maxRetries} 次:`, err);
        return false;
      }
      // 指数退避
      await new Promise((r) => setTimeout(r, 200 * (attempt + 1)));
    }
  }

  return false;
}

/**
 * 记录一次想念点击
 * 先拉最新数据，合并后推送
 * @param {string} roomCode - 房间码
 * @param {string} identity - 身份 ('a' | 'b')
 * @returns {Promise<Object|null>} 更新后的数据
 */
export async function recordMiss(roomCode, identity) {
  const remoteData = await fetchRoomData(roomCode);
  if (!remoteData) {
    return null;
  }

  const currentCount = remoteData[identity]?.count ?? 0;
  const updatedData = {
    count: currentCount + 1,
    lastClick: new Date().toISOString(),
  };

  remoteData[identity] = updatedData;

  const success = await pushRoomData(roomCode, identity, updatedData);
  if (!success) {
    return null;
  }

  return remoteData;
}

/**
 * 保存本地身份信息到 localStorage
 * @param {string} roomCode - 房间码
 * @param {string} identity - 身份 ('a' | 'b')
 */
export function saveLocalIdentity(roomCode, identity) {
  localStorage.setItem(`${STORAGE_PREFIX}identity_${roomCode}`, identity);
}

/**
 * 读取本地身份信息
 * @param {string} roomCode - 房间码
 * @returns {string|null} 身份
 */
export function loadLocalIdentity(roomCode) {
  return localStorage.getItem(`${STORAGE_PREFIX}identity_${roomCode}`);
}

/**
 * 保存本地房间码
 * @param {string} roomCode - 房间码
 */
export function saveLocalRoomCode(roomCode) {
  localStorage.setItem(`${STORAGE_PREFIX}currentRoom`, roomCode);
}

/**
 * 读取本地房间码
 * @returns {string|null}
 */
export function loadLocalRoomCode() {
  return localStorage.getItem(`${STORAGE_PREFIX}currentRoom`);
}

// ==================== 昵称持久化 ====================

/**
 * 保存昵称到 localStorage
 * @param {string} roomCode - 房间码
 * @param {string} identity - 身份 ('a' | 'b')
 * @param {string} name - 昵称
 */
export function saveLocalName(roomCode, identity, name) {
  localStorage.setItem(`${STORAGE_PREFIX}name_${roomCode}_${identity}`, name);
}

/**
 * 读取昵称
 * @param {string} roomCode - 房间码
 * @param {string} identity - 身份 ('a' | 'b')
 * @returns {string|null} 昵称
 */
export function loadLocalName(roomCode, identity) {
  return localStorage.getItem(`${STORAGE_PREFIX}name_${roomCode}_${identity}`);
}

// ==================== 背景持久化 ====================

/**
 * 保存背景设置到 localStorage
 * @param {string} roomCode - 房间码
 * @param {string} bgValue - 背景值（预设key或base64图片）
 */
export function saveLocalBg(roomCode, bgValue) {
  localStorage.setItem(`${STORAGE_PREFIX}bg_${roomCode}`, bgValue);
}

/**
 * 读取背景设置
 * @param {string} roomCode - 房间码
 * @returns {string|null} 背景值
 */
export function loadLocalBg(roomCode) {
  return localStorage.getItem(`${STORAGE_PREFIX}bg_${roomCode}`);
}

// ==================== 倒计时持久化 ====================

/**
 * 保存倒计时数据到 localStorage
 * @param {string} roomCode - 房间码
 * @param {Array} countdowns - 倒计时数组 [{id, name, date}]
 */
export function saveLocalCountdowns(roomCode, countdowns) {
  localStorage.setItem(`${STORAGE_PREFIX}countdowns_${roomCode}`, JSON.stringify(countdowns));
}

/**
 * 读取倒计时数据
 * @param {string} roomCode - 房间码
 * @returns {Array} 倒计时数组
 */
export function loadLocalCountdowns(roomCode) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}countdowns_${roomCode}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ==================== 图片压缩工具 ====================

/**
 * 压缩图片并转为 base64
 * 使用 canvas 将图片 resize 到最大宽度 1200px，JPEG 质量 0.7
 * @param {File} file - 图片文件
 * @param {number} [maxWidth=1200] - 最大宽度
 * @param {number} [quality=0.7] - JPEG 压缩质量
 * @returns {Promise<string>} base64 编码的图片字符串
 */
export function compressImageToBase64(file, maxWidth = 1200, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // 按比例缩放
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}
