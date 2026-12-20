// Toast notifications = short, non-blocking feedback after an action
// (Nielsen #1 visibility of system status, Shneiderman "informative feedback").
// Toasts can carry an action such as "Undo" (Shneiderman "permit easy reversal").

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createId } from '../utils/format';
import { speak } from '../utils/speech';

const ToastContext = createContext(null);

const ICONS = { success: CircleCheck, error: CircleAlert, warning: TriangleAlert, info: Info };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});
  const { settings } = useApp();

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id]);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (type, message, options = {}) => {
      const id = createId('toast');
      setToasts((list) => [...list.slice(-2), { id, type, message, action: options.action }]);
      // Toasts with an action stay longer so there is time to press "Undo".
      timers.current[id] = setTimeout(() => dismiss(id), options.action ? 8000 : 4500);
      if (settings.voice) speak(message);
    },
    [dismiss, settings.voice],
  );

  const api = useMemo(
    () => ({
      success: (message, options) => show('success', message, options),
      error: (message, options) => show('error', message, options),
      warning: (message, options) => show('warning', message, options),
      info: (message, options) => show('info', message, options),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* aria-live makes screen readers announce new toasts automatically */}
      <div className="toast-region" aria-live="polite" aria-label="Notifications">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          return (
            <div key={toast.id} className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
              <Icon className="toast-icon" size={20} aria-hidden="true" />
              <p className="toast-message">{toast.message}</p>
              {toast.action && (
                <button
                  type="button"
                  className="toast-action"
                  onClick={() => {
                    toast.action.onClick();
                    dismiss(toast.id);
                  }}
                >
                  {toast.action.label}
                </button>
              )}
              <button type="button" className="icon-btn toast-close" aria-label="Dismiss notification" onClick={() => dismiss(toast.id)}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
