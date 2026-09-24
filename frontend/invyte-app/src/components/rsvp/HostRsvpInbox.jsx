import { useMemo, useState } from 'react';
import { formatDate, formatTime } from '../../utils/dateTimeFormatters';
import Modal from '../common/Modal';
import HostEditRsvpModal from './HostEditRsvpModal';
import useHostRsvps from './useHostRsvps';
import { STATUS_FILTERS, dayKey, parseLocalDate, statusLabel, statusStyle } from './rsvpStatus';

function startsAt(rsvp) {
  const d = parseLocalDate(rsvp.event_date);
  if (isNaN(d)) return NaN;
  if (rsvp.start_time) {
    const [h, m] = rsvp.start_time.split(':');
    d.setHours(Number(h), Number(m), 0, 0);
  }
  return d.getTime();
}

// Upcoming events first (soonest to latest), then past events (most recent first).
function sortUpcomingFirst(list) {
  const now = Date.now();
  const time = (r) => startsAt(r);
  return [...list].sort((a, b) => {
    const aUp = time(a) >= now;
    const bUp = time(b) >= now;
    if (aUp !== bUp) return aUp ? -1 : 1;
    return aUp ? time(a) - time(b) : time(b) - time(a);
  });
}

function matchesSearch(rsvp, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [rsvp.name, rsvp.event_name, rsvp.status].some((v) => (v ?? '').toLowerCase().includes(q));
}

export default function HostRsvpInbox() {
  const { rsvps, hostedEvents, myRsvps, loading, error, updateRsvp, cancelRsvp } = useHostRsvps();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCancelled, setShowCancelled] = useState(false);
  const [selectedRsvpId, setSelectedRsvpId] = useState(null);
  const [editRsvp, setEditRsvp] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [actionError, setActionError] = useState('');

  // Days with more than one distinct event across hosted events and the user's own guest RSVPs.
  const conflictDays = useMemo(() => {
    const eventsByDay = {};
    const add = (date, eventId) => {
      const key = dayKey(date);
      if (key) (eventsByDay[key] ||= new Set()).add(eventId);
    };
    hostedEvents.forEach((e) => add(e.event_date, e.id));
    myRsvps
      .filter((r) => r.status === 'confirmed' || r.status === 'maybe')
      .forEach((r) => add(r.event_date, r.event_id));
    return new Set(Object.keys(eventsByDay).filter((k) => eventsByDay[k].size > 1));
  }, [hostedEvents, myRsvps]);

  // Search, status chips and the cancelled toggle drive both the list and the calendar.
  const visibleRsvps = useMemo(
    () =>
      sortUpcomingFirst(
        rsvps
          .filter((r) => showCancelled || r.status !== 'cancelled')
          .filter((r) => statusFilter === 'all' || r.status === statusFilter)
          .filter((r) => matchesSearch(r, search))
      ),
    [rsvps, showCancelled, statusFilter, search]
  );

  const listRsvps = visibleRsvps;

  function handleRowClick(rsvp) {
    setSelectedRsvpId(rsvp.id);
  }

  async function handleEditSubmit(changes) {
    await updateRsvp(editRsvp.id, changes);
    setEditRsvp(null);
  }

  async function handleConfirmCancel() {
    try {
      await cancelRsvp(cancelTarget.id);
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
    setCancelTarget(null);
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className="panel flex flex-col">
        <div className="panel-header">
          <span className="panel-badge">✉</span>
          <h2>RSVPs Received</h2>
          <span className="panel-count">{listRsvps.length} of {rsvps.length} RSVPs</span>
        </div>
        <div className="panel-divider"></div>

        <div className="search-bar">
          <span className="search-icon">⌕</span>
          <span>
            <input
              type="text"
              placeholder="Search guest, event or status"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 my-3">
          {['all', ...STATUS_FILTERS].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-xs capitalize ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'all' ? s : statusLabel(s)}
            </button>
          ))}
          <label className="flex items-center gap-1 text-xs ml-auto cursor-pointer">
            <input type="checkbox" className="checkbox checkbox-xs" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} />
            Show cancelled
          </label>
        </div>

        {actionError && <p className="text-error text-sm">{actionError}</p>}
        {loading && <p className="empty-message">Loading RSVPs…</p>}
        {error && <p className="empty-message">{error}</p>}

        {!loading && !error && listRsvps.length === 0 ? (
          <p className="empty-message">No RSVPs found</p>
        ) : (
          <div className="h-[480px] overflow-y-auto flex flex-col gap-2 pr-1">
            {listRsvps.map((rsvp) => {
              const style = statusStyle(rsvp.status);
              const conflict = conflictDays.has(dayKey(rsvp.event_date));
              return (
                <div
                  key={rsvp.id}
                  data-rsvp-id={rsvp.id}
                  onClick={() => handleRowClick(rsvp)}
                  className={`rounded-lg border p-3 cursor-pointer hover:bg-base-200
                    ${selectedRsvpId === rsvp.id ? 'border-primary ring-1 ring-primary' : 'border-base-300'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{rsvp.event_name}</p>
                      <p className="text-sm truncate">{rsvp.name}</p>
                    </div>
                    <span className={`text-xs rounded-full px-2 py-0.5 capitalize shrink-0 ${style.chip}`}>
                      {style.icon} {statusLabel(rsvp.status)}
                    </span>
                  </div>
                  <p className="event-detail">
                    {formatDate(rsvp.event_date)}{rsvp.start_time ? ` · ${formatTime(rsvp.start_time)}` : ''}
                    {conflict && <span title="Conflict: more than one event on this day"> ⚠️</span>}
                  </p>
                  <p className="event-detail">Meal: {rsvp.meal_preference || '—'}</p>
                  <p className="event-detail">Confirmation #: {rsvp.confirmation_number}</p>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={(e) => { e.stopPropagation(); setEditRsvp(rsvp); }}
                    >
                      Edit RSVP
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={rsvp.status === 'cancelled'}
                      onClick={(e) => { e.stopPropagation(); setCancelTarget(rsvp); }}
                    >
                      Cancel RSVP
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <HostEditRsvpModal
        rsvp={editRsvp}
        isOpen={!!editRsvp}
        onClose={() => setEditRsvp(null)}
        onSubmit={handleEditSubmit}
      />

      <Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel RSVP?">
        <p>This will cancel {cancelTarget?.name}'s RSVP to {cancelTarget?.event_name}.</p>
        <div className="modal-actions flex justify-center gap-2 mt-4">
          <button type="button" className="btn" onClick={() => setCancelTarget(null)}>Keep RSVP</button>
          <button type="button" className="btn btn-primary" onClick={handleConfirmCancel}>Cancel RSVP</button>
        </div>
      </Modal>
    </div>
  );
}
