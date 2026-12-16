import { useEffect, useRef } from 'react';

/** A short message at the bottom of the screen, sometimes with Undo. */
export default function Toast({ toast, onClose }) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => close.current(), toast.undo ? 12000 : 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="toast" hidden={!toast}>
      <p role="status">{toast?.message}</p>
      {toast?.undo && <button type="button" className="toast-undo" onClick={toast.undo}>Undo</button>}
      <button type="button" className="toast-close" aria-label="Close message" onClick={onClose}>&times;</button>
    </div>
  );
}
