import { useState } from 'react';
import { Shield, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function LoginScreen({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onLogin();
    }, 1200);
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: 'var(--bg)', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(88,166,255,0.1) 0%, transparent 70%)' }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(163,113,247,0.1) 0%, transparent 70%)' }} />

      <div className="card" style={{ width: 400, zIndex: 1, padding: 40, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: 16, background: 'var(--accent-bg)', borderRadius: '50%', marginBottom: 20 }}>
          <Shield size={40} style={{ color: 'var(--primary)' }} />
        </div>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>Compliance Intelligence</h1>
        <p className="muted" style={{ marginBottom: 32, fontSize: 13 }}>Secure Enterprise Workspace</p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 600 }}>Corporate Email</label>
            <input 
              type="email" 
              defaultValue="analyst@hcltech.com"
              disabled={loading}
              style={{ width: '100%', padding: '12px 16px', marginTop: 6, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} 
            />
          </div>
          <div style={{ textAlign: 'left', position: 'relative' }}>
            <label style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 600 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? "text" : "password"} 
                defaultValue="••••••••••••"
                disabled={loading}
                style={{ width: '100%', padding: '12px 40px 12px 16px', marginTop: 6, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          
          <button type="submit" className="primary" disabled={loading} style={{ marginTop: 16, padding: 14, justifyContent: 'center' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }}></span>
                Authenticating...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lock size={16} /> Secure Sign In <ArrowRight size={16} />
              </span>
            )}
          </button>
        </form>
        
        <div style={{ marginTop: 24, fontSize: 10, color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Lock size={10} /> Secured by local offline encryption
        </div>
      </div>
    </div>
  );
}
