import { Search, X } from 'lucide-react';
import './SearchBar.css';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  wide = false,
  className = '',
}) => {
  return (
    <div className={`search-bar ${wide ? 'search-bar--wide' : ''} ${className}`}>
      <span className="search-bar__icon">
        <Search size={15} />
      </span>
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
