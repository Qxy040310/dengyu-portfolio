import { defaultContent } from '../data/content';

const DB_NAME = 'yu-portfolio';
const DB_VERSION = 1;
const STORE_NAME = 'content';
const RECORD_KEY = 'portfolio-content';
const LOCAL_KEY = 'yu-portfolio-content-v1';

function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function text(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

/** 把读取到的旧数据补齐成当前版本，避免内容升级后页面报错。 */
export function normalizeContent(raw) {
  const base = clone(defaultContent);
  if (!raw || typeof raw !== 'object') return base;
  const input = raw;

  const site = { ...base.site };
  if (input.site && typeof input.site === 'object') {
    for (const key of Object.keys(site)) site[key] = text(input.site[key], site[key]);
  }

  const baseAbout = base.about;
  const inputAbout = input.about && typeof input.about === 'object' ? input.about : {};
  const about = {
    ...baseAbout,
    ...inputAbout,
    portrait: text(inputAbout.portrait, baseAbout.portrait),
    portraitWidth: Number(inputAbout.portraitWidth) || baseAbout.portraitWidth,
    portraitHeight: Number(inputAbout.portraitHeight) || baseAbout.portraitHeight,
    bio: Array.isArray(inputAbout.bio) && inputAbout.bio.length >= 1 ? inputAbout.bio.map((item) => text(item)) : baseAbout.bio,
  };

  const stats =
    Array.isArray(input.stats) && input.stats.length > 0
      ? input.stats.map((item, index) => {
          const fallback = base.stats[index] || { value: 0, pad: 2, suffix: '', unit: '', label: '', en: '' };
          const value = Number(item?.value);
          return {
            value: Number.isFinite(value) ? value : fallback.value,
            pad: Number(item?.pad) || fallback.pad,
            suffix: text(item?.suffix, fallback.suffix),
            unit: text(item?.unit, fallback.unit),
            label: text(item?.label, fallback.label),
            en: text(item?.en, fallback.en),
          };
        })
      : base.stats;

  const experience = Array.isArray(input.experience)
    ? input.experience.map((item) => ({
        period: text(item?.period),
        org: text(item?.org, text(item?.company)),
        role: text(item?.role),
        location: text(item?.location, text(item?.place)),
      }))
    : base.experience;

  const toolkit = Array.isArray(input.toolkit) ? input.toolkit.map((item) => text(item)).filter(Boolean) : base.toolkit;

  const projects = Array.isArray(input.projects)
    ? input.projects.map((item, index) => {
        const fallback = base.projects[index] || base.projects[0];
        const results = Array.isArray(item?.results)
          ? item.results.map((result) => ({ value: text(result?.value), unit: text(result?.unit), label: text(result?.label) }))
          : [];
        return {
          id: text(item?.id) || `project-${index + 1}`,
          no: String(index + 1).padStart(2, '0'),
          title: text(item?.title, fallback.title),
          latin: text(item?.latin, fallback.latin),
          tagline: text(item?.tagline, fallback.tagline),
          year: text(item?.year, fallback.year),
          category: text(item?.category),
          summary: text(item?.summary),
          challenge: text(item?.challenge),
          approach: text(item?.approach),
          outcome: text(item?.outcome),
          role: text(item?.role),
          services: text(item?.services),
          image: text(item?.image) || fallback.image,
          imageAlt: text(item?.imageAlt, fallback.imageAlt),
          width: Number(item?.width) || fallback.width,
          height: Number(item?.height) || fallback.height,
          results,
        };
      })
    : base.projects;

  return { revision: base.revision, site, about, stats, experience, toolkit, projects };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
    request.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
}

async function withStore(mode, operation) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const store = tx.objectStore(STORE_NAME);
      const request = operation(store);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
    });
  } finally {
    db.close();
  }
}

function readLocal() {
  try {
    const value = window.localStorage.getItem(LOCAL_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function writeLocal(value) {
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(value));
}

function clearLocal() {
  try {
    window.localStorage.removeItem(LOCAL_KEY);
  } catch {
    /* ignore */
  }
}

/** 首次打开时读取当前浏览器里的编辑记录；没有或读取失败则使用默认内容。 */
export async function loadContent() {
  const isCurrent = (raw) => Boolean(raw) && typeof raw === 'object' && raw.revision === defaultContent.revision;
  try {
    const saved = await withStore('readonly', (store) => store.get(RECORD_KEY));
    if (isCurrent(saved)) return normalizeContent(saved);
  } catch {
    /* 无痕模式或浏览器禁用 IndexedDB 时使用 localStorage 兜底 */
  }
  const local = readLocal();
  return isCurrent(local) ? normalizeContent(local) : clone(defaultContent);
}

/**
 * 先保存到 IndexedDB（可容纳图片），浏览器不支持时退回 localStorage。
 * 保存失败会抛出错误，ContentProvider 不会提前更新界面，避免“看起来保存了实际没保存”。
 */
export async function saveContent(content) {
  const payload = clone(content);
  try {
    await withStore('readwrite', (store) => store.put(payload, RECORD_KEY));
    clearLocal();
    return 'indexeddb';
  } catch {
    try {
      writeLocal(payload);
      return 'localstorage';
    } catch {
      throw new Error('保存失败：浏览器本地存储空间不足，请删除部分大图后重试。');
    }
  }
}

/** 清除本机编辑记录，下次打开恢复默认内容（供需要重置时在浏览器控制台调用）。 */
export async function clearSavedContent() {
  try {
    await withStore('readwrite', (store) => store.delete(RECORD_KEY));
  } catch {
    /* ignore */
  }
  clearLocal();
}
