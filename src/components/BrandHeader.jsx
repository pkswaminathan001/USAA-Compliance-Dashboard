export default function BrandHeader() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 16px',
      borderBottom: '1px solid var(--border)',
      marginBottom: 16,
      background: 'linear-gradient(90deg, rgba(88,166,255,0.08), transparent)',
      borderRadius: 6,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'linear-gradient(135deg, #58a6ff, #a371f7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 700, fontSize: 14,
        }}>
          CI
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.3 }}>
            Compliance Intelligence
          </div>
          <div style={{ fontSize: 10, color: 'var(--muted)' }}>
            Enterprise Compliance Platform · v1.0
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
        <span style={{
          padding: '4px 10px',
          background: 'rgba(63,185,80,0.15)',
          color: 'var(--success)',
          borderRadius: 12,
          fontWeight: 600,
        }}>
          ● Offline
        </span>
        <span className="badge neutral" style={{ fontSize: 10 }}>
          CONFIDENTIAL
        </span>
      </div>
    </div>
  );
}
