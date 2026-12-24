import { X, Presentation } from 'lucide-react';

export default function SlidePreviewModal({ slide, onClose }) {
  if (!slide) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.8)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: 700,
          width: '100%',
          maxHeight: '85vh',
          overflow: 'auto',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Presentation size={18} /> Slide {slide.page} — {slide.filename}
          </h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{
          background: 'var(--bg)',
          borderRadius: 8,
          padding: 20,
          border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 12 }}>
            Extracted Text from Slide
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)', fontFamily: 'var(--font-mono)' }}>
            {slide.text || '(No text extracted from this slide)'}
          </p>
        </div>

        <div style={{ marginTop: 16, display: 'flex', gap: 8, fontSize: 11, color: 'var(--muted)' }}>
          <span>Year: <b>{slide.year}</b></span>
          <span>·</span>
          <span>Page: <b>{slide.page}</b></span>
          <span>·</span>
          <span>Source: <b>{slide.filename}</b></span>
        </div>
      </div>
    </div>
  );
}
