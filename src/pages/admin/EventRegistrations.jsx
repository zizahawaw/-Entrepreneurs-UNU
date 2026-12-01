import { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../../services/api';
import { DataTable, Modal, ConfirmDialog, StatusBadge, Toast } from '../../components/admin/AdminUI';
import { exportToCsv } from '../../utils/helpers';
import { Download, Eye, Trash2 } from 'lucide-react';

const EventRegistrations = () => {
  const [items, setItems] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [regs, evts] = await Promise.all([adminApi.getEventRegistrations(), adminApi.getEvents()]);
      setItems(regs || []);
      setEvents(evts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([adminApi.getEventRegistrations(), adminApi.getEvents()])
      .then(([regs, evts]) => {
        setItems(regs || []);
        setEvents(evts || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((r) => {
      const matchSearch =
        (r.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.email || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.ticketCode || '').toLowerCase().includes(search.toLowerCase());
      const matchEvent = eventFilter === 'all' || r.eventId === eventFilter;
      return matchSearch && matchEvent;
    });
  }, [items, search, eventFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await adminApi.updateEventRegistration(id, { status });
      setToast({ type: 'success', message: 'Status pendaftaran diperbarui.' });
      await load();
    } catch {
      setToast({ type: 'error', message: 'Gagal memperbarui status.' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminApi.deleteEventRegistration(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Data pendaftaran dihapus.' });
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportToCsv(
      'event-registrations.csv',
      ['Ticket Code', 'Name', 'Email', 'WhatsApp', 'Institution', 'Event', 'Status', 'Date'],
      filtered.map((r) => [r.ticketCode, r.name, r.email, r.whatsapp, r.institution, r.eventName, r.status, r.createdAt])
    );
  };

  const columns = [
    { key: 'ticketCode', label: 'Kode Tiket', render: (r) => <strong>{r.ticketCode}</strong> },
    {
      key: 'name',
      label: 'Peserta',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 700, color: '#043e2e' }}>{r.name}</div>
          <div style={{ fontSize: 11.5, color: '#6b857c' }}>{r.email}</div>
        </div>
      )
    },
    { key: 'eventName', label: 'Event' },
    { key: 'institution', label: 'Institusi / Prodi' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <select
          className="ec-admin-select"
          style={{ width: 130, padding: '5px 8px', fontSize: 12 }}
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Attended">Attended</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      )
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="ec-admin-btn ec-admin-btn-secondary ec-admin-btn-sm" onClick={() => setDetail(r)}>
            <Eye size={13} />
          </button>
          <button type="button" className="ec-admin-btn ec-admin-btn-danger ec-admin-btn-sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 size={13} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div className="ec-admin-page-header">
        <div>
          <h1 className="ec-admin-page-title">Event Registrations</h1>
          <p className="ec-admin-page-desc">Daftar peserta yang mendaftar pada setiap event Entrepreneurs Club (terpisah dari rekrutmen).</p>
        </div>
        <button type="button" className="ec-admin-btn ec-admin-btn-secondary" onClick={handleExport}>
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, email, atau kode tiket..."
        filterSlot={
          <select className="ec-admin-select" style={{ width: 220 }} value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
            <option value="all">Semua Event</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        }
      />

      <Modal open={Boolean(detail)} title="Detail Pendaftaran Event" onClose={() => setDetail(null)}>
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
            <div><strong>Kode Tiket:</strong> {detail.ticketCode}</div>
            <div><strong>Event:</strong> {detail.eventName}</div>
            <div><strong>Nama:</strong> {detail.name}</div>
            <div><strong>Email:</strong> {detail.email}</div>
            <div><strong>WhatsApp:</strong> {detail.whatsapp}</div>
            <div><strong>Institusi:</strong> {detail.institution}</div>
            <div><strong>Status:</strong> <StatusBadge status={detail.status} /></div>
            <div><strong>Tanggal Daftar:</strong> {new Date(detail.createdAt).toLocaleString('id-ID')}</div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pendaftaran"
        message={`Hapus pendaftaran "${deleteTarget?.name}" (${deleteTarget?.ticketCode})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={saving}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default EventRegistrations;
