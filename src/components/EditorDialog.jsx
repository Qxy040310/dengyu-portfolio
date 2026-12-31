import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Close } from './Icons';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * 站内编辑器共用的弹窗：Portal 到 body，打开时背景 inert，支持 Tab 焦点循环、
 * Esc 关闭、点击遮罩关闭，并在关闭后把焦点还给触发按钮。
 */
export default function EditorDialog({ kicker = '编辑内容', title, size = 'about', onClose, footer, busy = false, children }) {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const dialog = dialogRef.current;
    if (!overlay || !dialog) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const outside = [];

    Array.from(document.body.children).forEach((node) => {
      if (node === overlay || node.contains(overlay) || node.tagName === 'SCRIPT') return;
      outside.push({ node, inert: node.inert });
      node.inert = true;
    });
    document.body.style.overflow = 'hidden';
    if (previousFocus instanceof HTMLElement) previousFocus.blur();

    const focusTarget = dialog.querySelector('[data-autofocus]') || closeRef.current || dialog;
    const focusTimer = window.setTimeout(() => focusTarget?.focus({ preventScroll: true }), 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (!busyRef.current) onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown, true);
      outside.forEach(({ node, inert }) => {
        node.inert = inert;
      });
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <div
      className={`editor-overlay${busy ? ' is-busy' : ''}`}
      ref={overlayRef}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busyRef.current) onCloseRef.current?.();
      }}
    >
      <section
        className={`editor-panel editor-panel--${size}`}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="editor-bar">
          <div className="editor-bar__title">
            <span className="editor-bar__kicker">{kicker}</span>
            <h2 id={titleId}>{title}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="editor-bar__close"
            onClick={() => !busy && onClose?.()}
            disabled={busy}
            aria-label="关闭编辑器"
          >
            <Close size={16} />
            <span>关闭</span>
          </button>
        </header>
        <div className="editor-panel__body">{children}</div>
        {footer ? <footer className="editor-footer">{footer}</footer> : null}
      </section>
    </div>,
    document.body,
  );
}
