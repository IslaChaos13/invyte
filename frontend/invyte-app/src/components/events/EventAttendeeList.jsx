import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEventAttendeeList } from './useEventAttendeeList';
import { useFilteredRSVPStatus } from './useFilteredRSVPStatus';
import { exportToCsv } from '../../utils/exportToCsv';
import { formatDateTime } from '../../utils/dateTimeFormatters';
import { statusLabel } from '../rsvp/rsvpStatus';
import Modal from '../common/Modal';
import HostEditRsvpModal from '../rsvp/HostEditRsvpModal';
import EventAttendeeHeader from '../events/EventAttendeeHeader';
import '../../css/Attendeeheader.css';
import AppLayout from '../../layouts/AppLayout';

export default function EventAttendeeList() {
  const { eventId } = useParams();

  const {
    event,
    eventRsvps,
    eventRsvpsLoading,
    eventRsvpsError,
    stats,
    updateRsvp,
    mealSummary,
    pendingCancel,
    setPendingCancel,
    cancellingRSVP,
    errorMessage,
    setErrorMessage,
    linkCopied,
    inviteLink,
    handleCancel,
    handleCopyLink,
    handleEmailAttendees,
    inviteModalOpen,
    closeInviteModal,
    inviteEmailsInput,
    setInviteEmailsInput,
    sendingInvites,
    inviteResults,
    submitInviteEmails,
    pendingDeleteEvent,
    setPendingDeleteEvent,
    deleteCountdown,
    startDeleteCountdown,
    cancelDeleteCountdown,
  } = useEventAttendeeList(eventId);

  const {
    searchTerm,
    setSearchTerm,
    selectedStatus,
    setSelectedStatus,
    STATUS_OPT,
    filteredRsvps,
  } = useFilteredRSVPStatus(eventRsvps);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [editRsvp, setEditRsvp] = useState(null);

  if (eventRsvpsLoading || !event) return <p>Loading attendees...</p>;
  if (eventRsvpsError) return <p>{eventRsvpsError}</p>;

  const selectedRsvps = eventRsvps.filter((r) => selectedIds.has(r.id));
  const allVisibleSelected =
    filteredRsvps.length > 0 && filteredRsvps.every((r) => selectedIds.has(r.id));
  const someVisibleSelected = filteredRsvps.some((r) => selectedIds.has(r.id));

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) filteredRsvps.forEach((r) => next.delete(r.id));
      else filteredRsvps.forEach((r) => next.add(r.id));
      return next;
    });
  };


 return (
    <>
      <AppLayout showSidebar={true}>
        <div className='container mx-auto px-6'>
          <div className='attendee-back'>
            <Link className='back-link' to='/host/dashboard'>
              ‹ Back to Dashboard
            </Link>
          </div>
          <EventAttendeeHeader
            event={event}
            eventId={eventId}
            stats={stats}
            filteredRsvps={filteredRsvps}
            inviteLink={inviteLink}
            linkCopied={linkCopied}
            onCopyLink={handleCopyLink}
            onEmailAttendees={handleEmailAttendees}
            onExportCsv={exportToCsv}
            onRequestDelete={() => setPendingDeleteEvent(true)}
          />

          <div className='divider'></div>

          {mealSummary.length > 0 && (
            <div className='mb-4' aria-label='Meal counts'>
              <h3 className='font-semibold mb-2'>Meal counts <span className='italic font-normal'>— includes only guests who selected "Going."</span></h3>
             
              <ul className='flex flex-wrap gap-2'>
                {mealSummary.map(({ label, count }) => (
                  <li key={label} className='badge badge-outline badge-lg'>
                    {label}: {count}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className='flex flex-wrap gap-4 items-center mb-4'>
            <input
              type='text'
              placeholder='Search by name or email'
              className='input input-bordered'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className='select select-bordered'
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value='All'>All statuses ({eventRsvps.length})</option>
              {STATUS_OPT.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(status)} ({stats[status]})
                </option>
              ))}
            </select>

            <button
              type='button'
              className='btn btn-outline btn-primary'
              disabled={selectedRsvps.length === 0}
              onClick={() =>
                exportToCsv(selectedRsvps, `${event.name || 'event'}-selected-attendees.csv`)
              }
            >
              Export selected ({selectedRsvps.length})
            </button>
            {selectedRsvps.length > 0 && (
              <button
                type='button'
                className='btn btn-ghost'
                onClick={() => setSelectedIds(new Set())}
              >
                Clear selection
              </button>
            )}
          </div>

          {!eventRsvps.length ? (
            <p>No RSVPs yet...</p>
          ) : (
            <table className='table table-zebra'>
              <thead>
                <tr>
                  <th>
                    <input
                      type='checkbox'
                      className='checkbox checkbox-sm'
                      aria-label='Select all shown attendees'
                      checked={allVisibleSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someVisibleSelected && !allVisibleSelected;
                      }}
                      onChange={toggleAllVisible}
                      disabled={filteredRsvps.length === 0}
                    />
                  </th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Meal Preference</th>
                  <th>Status</th>
                  <th>Response Date</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRsvps.length === 0 ? (
                  <tr>
                    <td colSpan={8} className='text-center text-base-content/60'>
                      No matching RSVPs.
                    </td>
                  </tr>
                ) : (
                  filteredRsvps.map((rsvp) => (
                    <tr key={rsvp.id}>
                      <td>
                        <input
                          type='checkbox'
                          className='checkbox checkbox-sm'
                          aria-label={`Select ${rsvp.user_name ?? rsvp.name ?? rsvp.email}`}
                          checked={selectedIds.has(rsvp.id)}
                          onChange={() => toggleRow(rsvp.id)}
                        />
                      </td>
                      <td>{rsvp.user_name ?? rsvp.name ?? `User ${rsvp.user_id}`}</td>
                      <td>{rsvp.email}</td>
                      <td>{rsvp.meal_preference ?? (event.has_meals && rsvp.status !== 'declined' ? 'Not selected' : '-')}</td>
                      <td>{statusLabel(rsvp.status)}</td>
                      <td>{formatDateTime(rsvp.created_at)}</td>
                      <td>{formatDateTime(rsvp.updated_at)}</td>
                      <td>
                        <div className="dropdown dropdown-hover">
                          <div tabIndex={0} role="button" className="btn m-1">⋮</div>
                          <ul tabIndex={-1} className="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
                            <li><button onClick={() => setEditRsvp({ ...rsvp, has_meals: event.has_meals, meals: event.meals })}>Edit</button></li>
                            <li>
                              <button
                                disabled={rsvp.status === 'cancelled' || cancellingRSVP === rsvp.id}
                                onClick={() => setPendingCancel(rsvp)}
                              >
                                {cancellingRSVP === rsvp.id ? 'Cancelling...' : 'Cancel RSVP'}
                              </button>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </AppLayout>

      <HostEditRsvpModal
        rsvp={editRsvp}
        isOpen={!!editRsvp}
        onClose={() => setEditRsvp(null)}
        onSubmit={async (changes) => {
          await updateRsvp(editRsvp.id, changes);
          setEditRsvp(null);
        }}
      />

       <Modal
        isOpen={!!pendingCancel}
        onClose={() => setPendingCancel(null)}
        title="Cancel RSVP"
      >
        <p className="text-center mb-4">
          Cancel RSVP for{' '}
          <span className="font-semibold">
            {pendingCancel?.name ?? `User ${pendingCancel?.user_id}`}
          </span>
          ?
        </p>
        <div className="flex justify-center gap-2">
          <button className="btn" onClick={() => setPendingCancel(null)}>
            Keep RSVP
          </button>
          <button className="btn btn-error" onClick={handleCancel}>
            Cancel RSVP
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={pendingDeleteEvent}
        onClose={() => setPendingDeleteEvent(false)}
        title="Delete Event?"
      >
        <p className="text-center mb-4">
          This will permanently delete this event and its associated RSVP information.
        </p>
        <div className="flex justify-center gap-2">
          <button className="btn" onClick={() => setPendingDeleteEvent(false)}>
            Keep Event
          </button>
          <button className="btn btn-error" onClick={startDeleteCountdown}>
            Delete Event
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={!!errorMessage}
        onClose={() => setErrorMessage(null)}
        title="Something went wrong"
      >
        <p className="text-center mb-4">{errorMessage}</p>
        <div className="flex justify-center">
          <button className="btn btn-primary" onClick={() => setErrorMessage(null)}>
            OK
          </button>
        </div>
      </Modal>
            <Modal
        isOpen={inviteModalOpen}
        onClose={closeInviteModal}
        title="Email Additional Attendees"
      >
        <p className="text-center mb-4">
          Enter emails to send the RSVP link to, separated by commas.
        </p>

        <textarea
          className="textarea textarea-bordered w-full mb-4"
          placeholder="email@example.com, another@example.com"
          value={inviteEmailsInput}
          onChange={(e) => setInviteEmailsInput(e.target.value)}
          disabled={sendingInvites}
        />

        {inviteResults.map((result) => (
          <p className="submit-note" key={result.email}>
            {result.email}: {result.ok ? 'Sent' : 'Failed to send'}
          </p>
        ))}

        <div className="flex justify-center gap-2">
          <button className="btn" onClick={closeInviteModal} disabled={sendingInvites}>
            Close
          </button>
          <button
            className="btn btn-primary"
            onClick={submitInviteEmails}
            disabled={sendingInvites}
          >
            {sendingInvites ? 'Sending...' : 'Send Invites'}
          </button>
        </div>
      </Modal>

      {deleteCountdown !== null && (
        <div className="delete-undo-toast">
          <span>Event will be deleted in {deleteCountdown} seconds</span>
          <button type="button" className="btn btn-sm" onClick={cancelDeleteCountdown}>
            Undo
          </button>
        </div>
      )}
    </>
  );
}