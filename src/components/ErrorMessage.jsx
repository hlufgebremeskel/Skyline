import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Reusable ErrorMessage Component
 * Displays a styled, accessible error banner with an optional retry action.
 *
 * @param {Object} props
 * @param {string} props.message - Descriptive error message to display.
 * @param {string} [props.title='Error'] - Short title for the error.
 * @param {Function} [props.onRetry] - Optional callback function to retry the failed action.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
function ErrorMessage({
  message,
  title = 'Unable to complete request',
  onRetry = null,
  className = '',
}) {
  if (!message) {
    return null;
  }

  return (
    <div
      className={`error-banner ${className}`.trim()}
      role="alert"
      aria-live="assertive"
    >
      <AlertCircle className="error-icon" size={20} aria-hidden="true" />
      <div className="error-content">
        <p className="error-title">{title}</p>
        <p className="error-message">{message}</p>
      </div>

      {onRetry && (
        <button
          type="button"
          className="error-retry-btn"
          onClick={onRetry}
          aria-label="Retry action"
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;

