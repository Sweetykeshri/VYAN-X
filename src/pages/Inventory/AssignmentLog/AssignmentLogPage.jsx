import { useState } from 'react';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Pagination from '../../../components/common/Pagination/Pagination';
import { dummyAssignmentLog } from '../../../data/dummyDevices';
import { filterBySearch, paginateData, getTotalPages } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatters';
import { ITEMS_PER_PAGE } from '../../../utils/constants';

const AssignmentLogPage = () => {
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('All');
  const [page, setPage] = useState(1);

  const filtered = filterBySearch(dummyAssignmentLog, search, ['bandId','athlete','assignedBy','status'])
    .filter(l => statusF === 'All' || l.status === statusF);
  const paginated = paginateData(filtered, page, ITEMS_PER_PAGE);

  return (
    <div style={{ animation:'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Assignment Log</h1><p className="page-subtitle">Complete history of device assignments</p></div>
        <SearchBar value={search} onChange={v=>{setSearch(v);setPage(1);}} placeholder="Search log..." />
      </div>

      <div style={{ display:'flex', gap:'var(--space-2)', marginBottom:'var(--space-4)', flexWrap:'wrap' }}>
        {['All','Active','Returned','Damaged','Lost'].map(s => (
          <button key={s} className={`filter-pill ${statusF===s?'filter-pill--active':''}`} onClick={()=>{setStatusF(s);setPage(1);}}>{s}</button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Band ID</Th><Th>Athlete</Th><Th>Assigned Date</Th>
            <Th>Returned Date</Th><Th>Assigned By</Th><Th>Status</Th><Th>Notes</Th>
          </tr>
        </thead>
        <tbody>
          {paginated.length === 0 ? <TableEmpty message="No assignment records found." /> :
            paginated.map(l => (
              <tr key={l.id}>
                <Td><span style={{ fontFamily:'monospace', fontSize:'var(--text-xs)', fontWeight:700, color:'var(--red-primary)', background:'var(--red-subtle)', padding:'2px 8px', borderRadius:'var(--radius-sm)' }}>{l.bandId}</span></Td>
                <Td><AthleteCell name={l.athlete} /></Td>
                <Td muted>{formatDate(l.assignedDate)}</Td>
                <Td muted>{l.returnedDate ? formatDate(l.returnedDate) : '—'}</Td>
                <Td muted>{l.assignedBy}</Td>
                <Td><StatusBadge status={l.status} showDot /></Td>
                <Td muted>{l.notes || '—'}</Td>
              </tr>
            ))}
        </tbody>
      </Table>
      <Pagination currentPage={page} totalPages={getTotalPages(filtered.length, ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />
    </div>
  );
};

export default AssignmentLogPage;
