import { useEffect, useState, useMemo } from 'react';
import { useEvent } from '../../context/EventContext';
import { cancelRsvpRequest } from '../rsvp/hostTools';
import { BASE_URL } from '../../api/auth';
import { validateEmail } from '../../utils/validation';

export function useEventAttendeeList(eventId) {
  const { event, fetchEvent, eventRsvps, eventRsvpsLoading, eventRsvpsError, fetchEventRsvps } = useEvent();

  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancellingRSVP, setCancellingRSVP] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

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
      .filter((email) => email && validateEmail(email));

    if (!emails.length) {
      setErrorMessage('Enter at least one valid email address.');
      return;
    }

    setSendingInvites(true);
    setInviteResults([]);

    try {
      const res = await fetch(`${BASE_URL}/events/${eventId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ emails }),
      });

      const data = await res.json();

      if (!res.ok && !data.results) {
        throw new Error(data.message || 'Failed to send invitations');
      }

      setInviteResults(data.results || []);
    } catch (err) {
      setErrorMessage('Could not send invitations. Please try again.');
    } finally {
      setSendingInvites(false);
    }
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
    inviteModalOpen, closeInviteModal,
    inviteEmailsInput, setInviteEmailsInput,
    sendingInvites, inviteResults, submitInviteEmails,
  };
}