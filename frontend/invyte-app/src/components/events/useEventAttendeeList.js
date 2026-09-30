import { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvent } from '../../context/EventContext';
import { cancelRsvpRequest } from '../rsvp/hostTools';
import { BASE_URL } from '../../api/auth';
import { validateEmail } from '../../utils/validation';
import { countMeals, getMealOptions } from '../../utils/mealOptions';

export function useEventAttendeeList(eventId) {
  const navigate = useNavigate();
  const { event, fetchEvent, eventRsvps, eventRsvpsLoading, eventRsvpsError, fetchEventRsvps, updateRsvp } = useEvent();

  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancellingRSVP, setCancellingRSVP] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [pendingDeleteEvent, setPendingDeleteEvent] = useState(false);
  const [deleteCountdown, setDeleteCountdown] = useState(null);
  const deletedRef = useRef(false);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmailsInput, setInviteEmailsInput] = useState('');
  const [sendingInvites, setSendingInvites] = useState(false);
  const [inviteResults, setInviteResults] = useState([]);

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

  const startDeleteCountdown = () => {
    if (deleteCountdown !== null) return;
    setPendingDeleteEvent(false);
    deletedRef.current = false;
    setDeleteCountdown(15);
  };

  const cancelDeleteCountdown = () => {
    setDeleteCountdown(null);
  };

  useEffect(() => {
    if (deleteCountdown === null) return;

    if (deleteCountdown === 0) {
      if (deletedRef.current) return;
      deletedRef.current = true;

      (async () => {
        try {
          const res = await fetch(`${BASE_URL}/events/${eventId}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          if (!res.ok) throw new Error();
          navigate('/host/dashboard');
        } catch (err) {
          setErrorMessage('Could not delete this event. Please try again.');
        }
      })();

      return;
    }

    const timer = setTimeout(() => setDeleteCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [deleteCountdown, eventId, navigate]);

  const inviteLink = event?.share_code
    ? `${window.location.origin}/invite/${event.share_code}`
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
    setInviteEmailsInput('');
    setInviteResults([]);
    setInviteModalOpen(true);
  };

  const closeInviteModal = () => {
    if (sendingInvites) return;
    setInviteModalOpen(false);
  };

  const submitInviteEmails = async () => {
    const emails = inviteEmailsInput
      .split(',')
      .map((email) => email.trim())
      .filter((email) => email && !validateEmail(email));

    if (!emails.length) {
      setErrorMessage('Enter at least one valid email address.');
      return;
    }

    setSendingInvites(true);
    setInviteResults([]);

    try {
      const settled = await Promise.allSettled(
        emails.map(async (email) => {
          const res = await fetch(`${BASE_URL}/events/${eventId}/invite`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email }),
          });
          return { email, ok: res.ok };
        })
      );

      setInviteResults(
        settled.map((result, index) =>
          result.status === 'fulfilled'
            ? result.value
            : { email: emails[index], ok: false }
        )
      );
    } catch (err) {
      setErrorMessage(err.message || 'Could not send invitations. Please try again.');
    } finally {
      setSendingInvites(false);
    }
  };

  const stats = useMemo(() => {
    const counts = { confirmed: 0, maybe: 0, declined: 0 };
    eventRsvps.forEach((r) => {
      // Cancelled RSVPs count toward "Can't go".
      const key = r.status === 'cancelled' ? 'declined' : r.status;
      if (key in counts) counts[key]++;
    });
    return { ...counts, total: eventRsvps.length };
  }, [eventRsvps]);

  const mealOptions = useMemo(
    () => (event?.has_meals ? getMealOptions(event.meals) : []),
    [event]
  );

  const mealSummary = useMemo(
    () => (mealOptions.length ? countMeals(eventRsvps, mealOptions) : []),
    [eventRsvps, mealOptions]
  );

  return {
    updateRsvp, mealSummary,
    event, eventRsvps, eventRsvpsLoading, eventRsvpsError, stats,
    pendingCancel, setPendingCancel,
    cancellingRSVP, errorMessage, setErrorMessage,
    linkCopied, inviteLink,
    handleCancel, handleCopyLink, handleEmailAttendees,
    inviteModalOpen, closeInviteModal,
    inviteEmailsInput, setInviteEmailsInput,
    sendingInvites, inviteResults, submitInviteEmails,
    pendingDeleteEvent, setPendingDeleteEvent,
    deleteCountdown, startDeleteCountdown, cancelDeleteCountdown,
  };
}