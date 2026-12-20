// Accessible dialog built on the native <dialog> element.
// showModal() makes the rest of the page inert, traps keyboard focus inside the
// dialog and closes on Escape — so keyboard and screen-reader users are supported.

import { useEffect, useId, useRef } from 'react';
import { TriangleAlert, X } from 'lucide-react';

export default function Modal({ open, title, description, onClose, children, footer, size = 'md' }) {
  const dialogRef = useRef(null);
  const previousFocus = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      previousFocus.current = document.activeElement;
      dialog.showModal();
      // Focus the element marked data-autofocus (e.g. "Cancel" on delete dialogs).
      dialog.querySelector('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      previousFocus.current?.focus?.(); // return focus to the button that opened it
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal-${size}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault(); // let React state decide when to close
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // click on the backdrop
      }}
    >
      {open && (
        <div className="modal-inner">
          <header className="modal-header">
            <div>
              <h2 id={titleId} className="modal-title">{title}</h2>
              {description && <p id={descriptionId} className="modal-description">{description}</p>}
            </div>
            <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="modal-body">{children}</div>
          {footer && <footer className="modal-footer">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

/**
 * Confirmation for destructive actions (error prevention).
 * Focus starts on "Cancel" so pressing Enter by accident does not delete anything.
 */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', tone = 'danger', onConfirm, onCancel }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel} data-autofocus>
            Cancel
          </button>
          <button type="button" className={`btn btn-${tone}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <span className={`confirm-icon confirm-icon-${tone}`} aria-hidden="true">
          <TriangleAlert size={22} />
        </span>
        <p>{message}</p>
      </div>
    </Modal>
  );
}
