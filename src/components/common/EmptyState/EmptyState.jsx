import { FileSearch } from 'lucide-react';
import './EmptyState.css';

const EmptyState = ({ icon, title = 'No results found', description, action }) => (
  <div className="empty-state">
    <div className="empty-state__icon">
      {icon || <FileSearch size={24} />}
    </div>
    <div className="empty-state__title">{title}</div>
    {description && <div className="empty-state__desc">{description}</div>}
    {action && action}
  </div>
);

export default EmptyState;
