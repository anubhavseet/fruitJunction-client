import { useEffect } from 'react';
import { X } from 'lucide-react';
import './BottomSheet.css';

export default function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = 540,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fj-sheet-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Details'}
    >
      <div
        className="fj-sheet-panel"
        style={{ maxWidth: `${maxWidth}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="fj-sheet-handle" aria-hidden="true" />
        {(title || onClose) && (
          <div className="fj-sheet-header">
            {title ? <h3 className="fj-sheet-title">{title}</h3> : <span />}
            <button
              type="button"
              className="fj-sheet-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        )}
        <div className="fj-sheet-body">{children}</div>
        {footer && <div className="fj-sheet-footer">{footer}</div>}
      </div>
    </div>
  );
}
