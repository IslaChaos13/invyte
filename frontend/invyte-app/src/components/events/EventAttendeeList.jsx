import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEvent } from '../../context/EventContext';
import { useAuth } from '../../context/AuthContext'
import TopNavBar from '../../layouts/TopNavBar';
import { formatDate, formatTime } from '../../utils/dateTimeFormatters'
import { useFilteredRSVPStatus } from './useFilteredRSVPStatus';
import { exportToCsv } from '../../utils/exportToCsv';
import { cancelRsvpRequest } from '../rsvp/hostTools';
import Modal from '../common/Modal';

export default function EventAttendeeList() {
  const { user } = useAuth();
  const { eventId } = useParams();
  const { event, fetchEvent, eventRsvps, eventRsvpsLoading, eventRsvpsError, fetchEventRsvps } = useEvent();
  const { searchTerm, setSearchTerm, selectedStatus, setSelectedStatus, STATUS_OPT, filteredRsvps } = useFilteredRSVPStatus(eventRsvps);
  
  const [ pendingCancel, setPendingCancel ] = useState(null);
  const [ cancellingRSVP, setCancellingRSVP ] = useState(null);
  const [ errorMessage, setErrorMessage ] = useState(null);

const handleCancel = async () => {
  const rsvp = pendingCancel;
  setPendingCancel(null)
  if (!rsvp) return; 

  setCancellingRSVP(rsvp.id)
  try {
    await cancelRsvpRequest(rsvp.id)
    await fetchEventRsvps(eventId)
  } catch (err) {
    setErrorMessage('Could not cancel this RSVP. Please try again')
  } finally {
    setCancellingRSVP(null)
  }
}


  useEffect(() => {
    if (eventId) {
      fetchEvent(eventId);
      fetchEventRsvps(eventId);
    }
  }, [eventId, fetchEvent, fetchEventRsvps])


  if (eventRsvpsLoading) return <p>Loading attendees...</p>
  if (eventRsvpsError) return <p>{eventRsvpsError}</p>
  if (!eventRsvps.length) return <p>No RSVPs yet...</p>

  return (
    <>
      <TopNavBar role={user?.role} />

      <div className='container mx-auto'>



        <div className='mt-24 px-6'>
          <Link className="back-link" to="/host/dashboard">
            ‹ Back to Dashboard
          </Link>
      

          <div className='divider'></div>
          <div className='bg-base-200 rounded-box shadow p-6 flex flex-col items-center text-center gap-2'>
            <h1 className='text-center text-primary font-bold text-2xl'>{event?.name}</h1>
            <p className='text-center text-secondary font-semibold'>Date: {formatDate(event?.event_date)} </p>
            <p className='text-center text-secondary font-semibold'>Time:  {formatTime(event?.start_time)}</p>
            <p className='text-center text-secondary font-semibold'>Location: {event?.location}</p>
            <p className='text-center text-secondary font-semibold'>Description: {event?.description} </p>
          </div>
          <div className='divider'></div>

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
              <option value='All'>All statuses</option>
              {STATUS_OPT.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
                      <button type='button' className='btn btn-outline btn-primary ml-auto' onClick={()=>exportToCsv(filteredRsvps, `${event?.name || 'event'}-attendees.csv`)}>Download as CSV</button>

          </div>
          

          <table className='table table-zebra'>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Meal Preference</th>
                <th>Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRsvps.length === 0 ? (
                <tr>
                  <td colSpan={5} className='text-center text-base-content/60'>
                    No matching RSVPs.
                  </td>
                </tr>
              ) : (
                filteredRsvps.map((rsvp) => (
                  <tr key={rsvp.id}>
                    <td>{rsvp.user_name ?? rsvp.name ?? `User ${rsvp.user_id}`}</td>
                    <td>{rsvp.email}</td>
                    <td>{rsvp.meal_preference ?? '-'}</td>
                    <td className='capitalize-first'>{rsvp.status}</td>
                    <td>{formatDate(rsvp.updated_at)}</td>
                    <td><div class="dropdown dropdown-hover">
                      <div tabindex="0" role="button" class="btn m-1">⋮</div>
                      <ul tabindex="-1" class="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">

                      <li><button>Edit</button></li>
                      <li><button
                      disabled={rsvp.status === 'cancelled' || cancellingRSVP === rsvp.id}
                      onClick={() => setPendingCancel(rsvp)}
                      >{cancellingRSVP === rsvp.id ? 'Cancelling...' : 'Cancel RSVP'}
                      
                      </button></li>

                      </ul>
                    </div></td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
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
        </div>
      </div>


    </>
  )
}