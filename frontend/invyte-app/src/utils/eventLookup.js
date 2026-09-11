const BASE_URL = 'http://localhost:8000'

export default async function eventLookUP(id) {
  const response = await fetch(`${BASE_URL}/api/events/${id}`, {
    credentials: 'include'
  })

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Somthing went wrong fetching your event')
  }

  const data = await response.json()

  return data.event
}