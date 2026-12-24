import { useState, useEffect, useRef } from 'react';
import { Clock, LogOut } from 'lucide-react';

export default function SessionTimeout({ onLogout }) {
  const TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes
  const WARNING_MS = 30 * 1000;     // Show warning at 30 seconds left

  const [timeLeft, setTimeLeft] = useState(TIMEOUT_MS);
  const [showWarning, setShowWarning] = useState(false);
  const timerRef = useRef(null);
  const lastActivityRef = useRef(Date.now());

  // Reset timer on user activity
  const resetTimer = () => {
    lastActivityRef.current = Date.now();
    setTimeLeft(TIMEOUT_MS);
    setShowWarning(false);
  };

  useEffect(() => {
    // Activity listeners
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, resetTimer));

    // Interval to update timer every second
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const remaining = TIMEOUT_MS - elapsed;
      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        onLogout();
      } else if (remaining <= WARNING_MS) {
        setShowWarning(true);
      }
    }, 1000);

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [onLogout]);

  // Format time as MM:SS
  const formatTime = (ms) => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        background: showWarning ? 'rgba(248, 81, 73, 0.15)' : 'var(--card)',
        border: `1px solid ${showWarning ? 'var(--danger)' : 'var(--border)'}`,
        borderRadius: 12,
        padding: '8px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 13,
        fontWeight: 600,
        color: showWarning ? 'var(--danger)' : 'var(--text)',
        zIndex: 1000,
        boxShadow: 'var(--shadow-lg)',
        transition: 'all 0.3s ease',
      }}
    >
      <Clock size={14} />
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>
        Auto-logout in {formatTime(timeLeft)}
      </span>
      {showWarning && (
        <button
          onClick={resetTimer}
          style={{
            marginLeft: 6,
            background: 'var(--danger)',
            color: 'white',
            border: 'none',
            padding: '4px 10px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Stay Logged In
        </button>
      )}
    </div>
  );
}
