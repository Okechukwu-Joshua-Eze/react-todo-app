//import { Link } from 'react-router-dom';
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Useful for logging later (Sentry, etc.)
    console.error('ErrorBoundary caught an error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h1 className="error-title">Something went wrong</h1>
          <p className="error-text">
            The page crashed unexpectedly. Try again.
          </p>

          <details className="error-details">
            <summary>See error details</summary>
            <pre>{this.state.error?.message}</pre>
          </details>

          <button className="error-btn" onClick={this.handleReset}>
            Try again
          </button>

          <div style={{ marginTop: 12 }}>
            <a href="/" className="back-btn">
              Go to Todos
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
