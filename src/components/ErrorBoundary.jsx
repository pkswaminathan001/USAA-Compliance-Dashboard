import React from "react";
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return (<div style={{ padding: 40, background: "var(--panel)", border: "1px solid var(--danger)", borderRadius: 12, color: "var(--danger)", margin: "20px 0" }}><h2 style={{ margin: "0 0 10px 0", fontSize: 18 }}>⚠️ Data Rendering Error</h2><p style={{ fontSize: 13, color: "var(--text)" }}>Check the console for details.</p><pre style={{ background: "var(--panel-2)", padding: 16, borderRadius: 8, fontSize: 12, overflow: "auto" }}>{this.state.error?.toString()}</pre></div>);
    }
    return this.props.children;
  }
}
