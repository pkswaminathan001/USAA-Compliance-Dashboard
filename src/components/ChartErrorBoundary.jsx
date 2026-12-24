import { Component } from 'react';
export default class ChartErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('Chart error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ borderColor: 'var(--danger)', background: 'rgba(248,81,73,0.05)' }}>
          <h3 style={{ color: 'var(--danger)' }}>⚠️ Chart failed to render</h3>
          <p className="muted small">Rest of the app is still working. Try refreshing.</p>
          <details style={{ marginTop: 8 }}>
            <summary className="muted small" style={{ cursor: 'pointer' }}>Error details</summary>
            <pre className="small" style={{ marginTop: 8, overflow: 'auto' }}>{String(this.state.error)}</pre>
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}
