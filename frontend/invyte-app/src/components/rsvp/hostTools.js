import { BASE_URL } from "../../api/auth";

export async function cancelRsvpRequest(id) {
  const response = await fetch (`${BASE_URL}/rsvps/${id}/cancel`, 
  { method: 'PATCH',
    credentials: 'include',
  })
  if(!response.ok) throw new Error('Failed to cancel RSVP');
  return response.json();
}