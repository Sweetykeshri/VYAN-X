import './StatusBadge.css';

const StatusBadge = ({ status, showDot = false, size = 'md' }) => {
  const slug = status?.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '') || 'none';
  const sizeClass = size !== 'md' ? `badge--${size}` : '';

  return (
    <span className={`badge badge--${slug} ${sizeClass}`}>
      {showDot && <span className="badge__dot" aria-hidden="true" />}
      {status}
    </span>
  );
};

export default StatusBadge;
