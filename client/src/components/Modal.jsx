import { useEffect, useId, useRef } from 'react';

/** Accessible dialog: Esc or a click outside closes it; focus moves into it on open. */
export default function Modal({ title, onClose, children, width = 620 }) {
  const titleId = useId();
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const first = ref.current?.querySelector('input, textarea, select, button:not([data-close])');
    first?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} style={{ maxWidth: width }}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
