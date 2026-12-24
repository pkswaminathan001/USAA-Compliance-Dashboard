import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function useToast() {
  const [toasts, setToasts] = useState([]);
  return {
    toasts,
    toast: (message, type = 'info') => {
      const id = Date.now();
      setToasts(t => [...t, { id, message, type }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
    },
    dismiss: id => setToasts(t => t.filter(x => x.id !== id)),
  };
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => {
        const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
        const color = t.type === 'success' ? 'var(--success)' : t.type === 'error' ? 'var(--danger)' : 'var(--primary)';
        return (
          <div key={t.id} style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderLeft: `4px solid ${color}`,
            borderRadius: 8,
            padding: '12px 16px',
            minWidth: 300,
            maxWidth: 400,
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            animation: 'toastSlideIn 250ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}>
            <Icon size={16} style={{ color, flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 13 }}>{t.message}</div>
            <button onClick={() => onDismiss(t.id)} style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 2 }}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
