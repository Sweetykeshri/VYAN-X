import './Card.css';

export const Card = ({
  children,
  hoverable = false,
  redBorder = false,
  elevated = false,
  compact = false,
  flush = false,
  className = '',
  ...rest
}) => {
  const classes = [
    'card',
    hoverable ? 'card--hoverable' : '',
    redBorder ? 'card--red-border' : '',
    elevated ? 'card--elevated' : '',
    compact ? 'card--compact' : '',
    flush ? 'card--flush' : '',
    className,
  ].filter(Boolean).join(' ');

  return <div className={classes} {...rest}>{children}</div>;
};

export const CardHeader = ({ title, subtitle, action, children }) => (
  <div className="card__header">
    <div>
      {title && <div className="card__title">{title}</div>}
      {subtitle && <div className="card__subtitle">{subtitle}</div>}
      {children}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const StatCard = ({
  label,
  value,
  icon,
  iconColor = 'red',
  delta,
  deltaDir = 'neutral',
  alert = false,
  accentBar = false,
}) => (
  <div className={`stat-card ${alert ? 'stat-card--alert' : ''}`}>
    {accentBar && <div className="stat-card__accent" />}
    <div className="stat-card__header">
      <div>
        <div className="stat-card__value">{value}</div>
        <div className="stat-card__label">{label}</div>
        {delta && (
          <div className={`stat-card__delta stat-card__delta--${deltaDir}`}>
            {deltaDir === 'up' ? '↑' : deltaDir === 'down' ? '↓' : ''}
            {delta}
          </div>
        )}
      </div>
      {icon && (
        <div className={`stat-card__icon stat-card__icon--${iconColor}`}>
          {icon}
        </div>
      )}
    </div>
  </div>
);

export default Card;
