const API_BASE = 'http://localhost:8000'

export async function lookupRsvp(confirmationNumber) {
  const response = await fetch(
    `${API_BASE}/api/rsvps/confirmation/${confirmationNumber}`, 
   );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Something went wrong fetching your RSVP');
  }

 const data = await response.json();

 return data.rsvp
}

// {cache: 'no-store'}

