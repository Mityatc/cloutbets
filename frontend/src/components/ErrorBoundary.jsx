import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error for debugging
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI
      return (
        <div className="error-boundary">
          <div className="error-content">
            <div className="error-icon">⚠️</div>
            <h2>Something went wrong</h2>
            <p>We're sorry, but something unexpected happened.</p>
            {process.env.NODE_ENV === 'development' && (
              <details className="error-details">
                <summary>Error Details (Development Only)</summary>
                <pre className="error-stack">
                  {this.state.error && this.state.error.toString()}
                  <br />
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
            <button 
              onClick={() => window.location.reload()} 
              className="error-reload-btn"
            >
              Reload Page
            </button>
          </div>

          <style jsx>{`
            .error-boundary {
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 200px;
              padding: 2rem;
              background: rgba(255, 71, 87, 0.1);
              border: 1px solid rgba(255, 71, 87, 0.3);
              border-radius: 8px;
              margin: 1rem;
            }

            .error-content {
              text-align: center;
              max-width: 500px;
            }

            .error-icon {
              font-size: 3rem;
              margin-bottom: 1rem;
            }

            .error-content h2 {
              color: #ff4757;
              font-size: 1.5rem;
              margin-bottom: 0.5rem;
            }

            .error-content p {
              color: rgba(255, 255, 255, 0.8);
              margin-bottom: 1.5rem;
            }

            .error-details {
              text-align: left;
              margin: 1rem 0;
              padding: 1rem;
              background: rgba(0, 0, 0, 0.3);
              border-radius: 4px;
              border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .error-details summary {
              color: #ffc107;
              cursor: pointer;
              margin-bottom: 0.5rem;
            }

            .error-stack {
              color: #ff6b6b;
              font-size: 0.8rem;
              white-space: pre-wrap;
              word-break: break-word;
              max-height: 200px;
              overflow-y: auto;
            }

            .error-reload-btn {
              background: #ff4757;
              color: white;
              border: none;
              padding: 0.75rem 1.5rem;
              border-radius: 6px;
              font-weight: 500;
              cursor: pointer;
              transition: all 0.2s ease;
            }

            .error-reload-btn:hover {
              background: #ff3742;
              transform: translateY(-1px);
            }

            @media (max-width: 640px) {
              .error-boundary {
                padding: 1rem;
                margin: 0.5rem;
              }

              .error-content h2 {
                font-size: 1.25rem;
              }

              .error-stack {
                font-size: 0.7rem;
              }
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
