import './PageHero.css';

/**
 * PageHero — premium dark banner at the top of a page.
 *
 * Props:
 *   title       string         required
 *   subtitle    string         optional
 *   badge       string         optional — e.g. "Live", "AI-Powered"
 *   badgeDot    bool           animated pulse dot in badge
 *   actions     ReactNode      optional — buttons / controls
 *   stats       Array<{label, value, color?}>  optional mini-stat strip
 *   icon        ReactNode      optional — lucide icon shown left of title
 */
const PageHero = ({
  title,
  subtitle,
  badge,
  badgeDot  = false,
  actions,
  stats     = [],
  icon,
}) => (
  <div className="page-hero" role="banner">
    <div className="page-hero__inner">
      <div className="page-hero__left">
        {icon && <div className="page-hero__icon">{icon}</div>}
        <div>
          <div className="page-hero__header-row">
            <h1 className="page-hero__title">{title}</h1>
            {badge && (
              <span className="page-hero__badge">
                {badgeDot && <span className="page-hero__badge-dot" />}
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="page-hero__subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="page-hero__actions">{actions}</div>}
    </div>

    {stats.length > 0 && (
      <div className="page-hero__stats">
        {stats.map((s, i) => (
          <div key={i} className="page-hero__stat">
            <div
              className="page-hero__stat-value"
              style={s.color ? { color: s.color } : {}}
            >
              {s.value}
            </div>
            <div className="page-hero__stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default PageHero;
