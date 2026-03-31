// Verifies: FR-013 -- Toast notification system
// Owner: frontend-coder-1
//
// ToastProvider context with useToast() hook.
// Success (green) and error (red) toasts, auto-dismiss after 3s, stacked bottom-right.

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface ToastContextType {
  showToast: (message: string, type: 'success' | 'error') => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

// Verifies: FR-013 -- useToast hook for any component to show toasts
export function useToast(): ToastContextType {
  return useContext(ToastContext);
}

// Verifies: FR-013 -- ToastProvider wraps app, manages toast state
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Verifies: FR-013 -- Auto-dismiss after 3 seconds
  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Verifies: FR-013 -- Stack in bottom-right corner */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium animate-[slideIn_0.2s_ease-out] ${
              toast.type === 'success'
                ? 'bg-green-600/95 border border-green-500/50'
                : 'bg-red-600/95 border border-red-500/50'
            }`}
          >
            {toast.type === 'success'
              ? <CheckCircle className="w-4 h-4 shrink-0" />
              : <XCircle className="w-4 h-4 shrink-0" />
            }
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 p-0.5 hover:bg-white/20 rounded transition-colors shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
