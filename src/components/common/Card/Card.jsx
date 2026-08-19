import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './Card.css';

/* ─── Card ─────────────────────────────────────────── */
export const Card = ({
  children,
  hoverable   = false,
  redBorder   = false,
  elevated    = false,
  compact     = false,
  flush       = false,
  glass       = false,
  featured    = false,
  highlight   = false,
  className   = '',
  ...rest
}) => {
  const classes = [
    'card',
    hoverable  ? 'card--hoverable' : '',
    redBorder  ? 'card--accent'    : '',
    elevated   ? 'card--elevated'  : '',
    compact    ? 'card--compact'   : '',
    flush      ? 'card--flush'     : '',
    glass      ? 'card--glass'     : '',
    featured   ? 'card--featured'  : '',
    highlight  ? 'card--highlight' : '',
    className,
  ].filter(Boolean).join(' ');

  return <div className={classes} {...rest}>{children}</div>;
};

/* ─── CardHeader ────────────────────────────────────── */
export const CardHeader = ({ title, subtitle, action, children }) => (
  <div className="card__header">
    <div className="card__header-left">
      {title    && <div className="card__title">{title}</div>}
      {subtitle && <div className="card__subtitle">{subtitle}</div>}
      {children}
    </div>
    {action && <div style={{ flexShrink: 0 }}>{action}</div>}
  </div>
);

/* ─── StatCard ───────────────────────────────────────── */
const DELTA_ICONS = {
  up:      <TrendingUp  size={11} />,
  down:    <TrendingDown size={11} />,
  neutral: <Minus        size={11} />,
};

export const StatCard = ({
  label,
  value,
  icon,
  iconColor = 'red',
  delta,
  deltaDir  = 'neutral',
  alert     = false,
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
            {DELTA_ICONS[deltaDir]}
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
