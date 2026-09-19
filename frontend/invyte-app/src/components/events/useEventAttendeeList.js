import { useEffect, useState, useMemo } from 'react';
import { useEvent } from '../../context/EventContext';
import { cancelRsvpRequest } from '../rsvp/hostTools';

export function useEventAttendeeList(eventId) {
  const { event, fetchEvent, eventRsvps, eventRsvpsLoading, eventRsvpsError, fetchEventRsvps } = useEvent();

  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancellingRSVP, setCancellingRSVP] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (eventId) {
      fetchEvent(eventId);
      fetchEventRsvps(eventId);
    }
  }, [eventId, fetchEvent, fetchEventRsvps]);

  const handleCancel = async () => {
    const rsvp = pendingCancel;
    setPendingCancel(null);
    if (!rsvp) return;

    setCancellingRSVP(rsvp.id);
    try {
      await cancelRsvpRequest(rsvp.id);
      await fetchEventRsvps(eventId);
    } catch (err) {
      setErrorMessage('Could not cancel this RSVP. Please try again');
    } finally {
      setCancellingRSVP(null);
    }
  };

  const inviteLink = event?.share_code
    ? `${window.location.origin}/rsvp/${event.share_code}`
    : '';

  const handleCopyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setErrorMessage('Could not copy the link. Please copy it manually.');
    }
  };

  const handleEmailAttendees = () => {
    const emails = eventRsvps.map((r) => r.email).filter(Boolean);
    if (!emails.length) {
      setErrorMessage('No attendee emails to send to yet.');
      return;
    }
    const subject = encodeURIComponent(`RSVP for ${event?.name || 'our event'}`);
    const body = encodeURIComponent(
      `Hi!\n\nHere's the link to RSVP for ${event?.name || 'the event'}:\n${inviteLink}\n\nSee you there!`
    );
    window.location.href = `mailto:?bcc=${emails.join(',')}&subject=${subject}&body=${body}`;
  };

  const stats = useMemo(() => {
  const counts = { confirmed: 0, maybe: 0, declined: 0 };
  eventRsvps.forEach((r) => {
    const status = (r.status || '').toLowerCase();
    if (status === 'confirmed' || status === 'going' || status === 'accepted') {
      counts.confirmed++;
    } else if (status === 'maybe' || status === 'tentative') {
      counts.maybe++;
    } else if (status === 'declined' || status === 'not going' || status === 'cancelled') {
      counts.declined++;
    }
  });
  return { ...counts, total: eventRsvps.length };
}, [eventRsvps]);

  return {
    event, eventRsvps, eventRsvpsLoading, eventRsvpsError, stats,
    pendingCancel, setPendingCancel,
    cancellingRSVP, errorMessage, setErrorMessage,
    linkCopied, inviteLink,
    handleCancel, handleCopyLink, handleEmailAttendees,
  };
}