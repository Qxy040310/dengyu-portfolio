import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { defaultContent } from '../data/content';
import { loadContent, normalizeContent, saveContent } from '../utils/storage';

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(defaultContent);
  const [ready, setReady] = useState(false);
  const contentRef = useRef(defaultContent);
  const queueRef = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;
    loadContent()
      .then((saved) => {
        if (cancelled) return;
        contentRef.current = saved;
        setContent(saved);
      })
      .catch(() => {
        /* 读取失败时继续使用默认内容 */
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * 队列化保存：先写入浏览器存储，成功后才更新 React 状态；
   * 多次编辑依次执行，后一次总是基于前一次已保存的内容。
   */
  const commit = useCallback((recipe) => {
    const run = async () => {
      const next = normalizeContent(typeof recipe === 'function' ? recipe(contentRef.current) : recipe);
      await saveContent(next);
      contentRef.current = next;
      setContent(next);
      return next;
    };
    const result = queueRef.current.then(run, run);
    queueRef.current = result.catch(() => {});
    return result;
  }, []);

  const value = useMemo(() => ({ content, ready, commit }), [content, ready, commit]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const value = useContext(ContentContext);
  if (!value) throw new Error('useContent 必须在 ContentProvider 内使用');
  return value;
}
