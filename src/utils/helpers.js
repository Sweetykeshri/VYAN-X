export const generateId = (prefix = 'ID') => {
  return `${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

export const generateAthleteId = () => {
  return `ATH-${String(Math.floor(Math.random() * 9000) + 1000)}`;
};

export const generateInvoiceNumber = () => {
  return `INV-${String(Date.now()).slice(-6)}`;
};

export const sortBy = (array, key, direction = 'asc') => {
  return [...array].sort((a, b) => {
    const valA = a[key];
    const valB = b[key];
    if (valA == null) return 1;
    if (valB == null) return -1;
    if (typeof valA === 'string') {
      return direction === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    }
    return direction === 'asc' ? valA - valB : valB - valA;
  });
};

export const filterBySearch = (array, searchTerm, fields) => {
  if (!searchTerm) return array;
  const term = searchTerm.toLowerCase();
  return array.filter((item) =>
    fields.some((field) => {
      const val = item[field];
      return val && String(val).toLowerCase().includes(term);
    })
  );
};

export const paginateData = (array, page, perPage) => {
  const start = (page - 1) * perPage;
  return array.slice(start, start + perPage);
};

export const getTotalPages = (total, perPage) => {
  return Math.ceil(total / perPage);
};

export const getDaysInStage = (dateEnteredStage) => {
  if (!dateEnteredStage) return 0;
  const now = new Date();
  const entered = new Date(dateEnteredStage);
  return Math.floor((now - entered) / (1000 * 60 * 60 * 24));
};

export const isExpiringSoon = (expiryDate, daysThreshold = 30) => {
  if (!expiryDate) return false;
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diffDays = Math.floor((expiry - now) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= daysThreshold;
};

export const isExpired = (expiryDate) => {
  if (!expiryDate) return false;
  return new Date(expiryDate) < new Date();
};

export const groupBy = (array, key) => {
  return array.reduce((acc, item) => {
    const group = item[key];
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});
};

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
