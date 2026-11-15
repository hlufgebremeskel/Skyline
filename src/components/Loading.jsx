import { Loader2 } from 'lucide-react';

/**
 * Reusable Loading Component
 * Displays an accessible, animated loading spinner with an optional message.
 *
 * @param {Object} props
 * @param {string} [props.message='Loading...'] - Screen-reader and visual status text.
 * @param {number} [props.size=22] - Pixel size of the icon.
 * @param {boolean} [props.inline=false] - Whether to render inline or centered block.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
function Loading({
  message = 'Loading...',
  size = 22,
  inline = false,
  className = '',
}) {
  return (
    <div
      className={`loading-container ${inline ? 'is-inline' : ''} ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="loading-spinner" size={size} aria-hidden="true" />
      {message && <span className="loading-text">{message}</span>}
    </div>
  );
}

export default Loading;

