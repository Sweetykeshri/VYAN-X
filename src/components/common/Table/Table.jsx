import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { getInitials } from '../../../utils/formatters';
import './Table.css';

export const Table = ({ children, className = '' }) => (
  <div className={`table-container ${className}`}>
    <table className="table">{children}</table>
  </div>
);

export const Th = ({
  children,
  sortable = false,
  sorted = null,
  onSort,
  className = '',
}) => {
  const SortIcon = () => {
    if (!sortable) return null;
    if (sorted === 'asc') return <ChevronUp size={13} />;
    if (sorted === 'desc') return <ChevronDown size={13} />;
    return <ChevronsUpDown size={13} />;
  };
  return (
    <th
      className={`${sortable ? 'sortable' : ''} ${sorted ? 'sorted' : ''} ${className}`}
      onClick={sortable ? onSort : undefined}
    >
      {children}
      {sortable && <span className="sort-icon"><SortIcon /></span>}
    </th>
  );
};

export const Td = ({ children, muted = false, className = '' }) => (
  <td className={`${muted ? 'text-muted' : ''} ${className}`}>{children}</td>
);

export const TableActions = ({ children }) => (
  <div className="table__actions">{children}</div>
);

export const TableEmpty = ({ message = 'No records found.' }) => (
  <tr>
    <td colSpan="100%" className="table__empty">{message}</td>
  </tr>
);

export const AthleteCell = ({ name, sub }) => (
  <div className="athlete-cell">
    <div className="athlete-avatar">{getInitials(name)}</div>
    <div>
      <div className="athlete-cell__name">{name}</div>
      {sub && <div className="athlete-cell__sub">{sub}</div>}
    </div>
  </div>
);

export default Table;
