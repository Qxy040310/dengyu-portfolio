import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** 轻量结果提示：保存/上传/删除后短暂出现，不改变页面布局。 */
export default function EditToast({ message, type = 'success', onDismiss }) {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => dismissRef.current?.(), 4200);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return createPortal(
    <div className={`edit-toast edit-toast--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span className="edit-toast__dot" aria-hidden="true" />
      <span>{message}</span>
    </div>,
    document.body,
  );
}
