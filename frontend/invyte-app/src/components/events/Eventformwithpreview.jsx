import { useState } from 'react';
import  CreateEvent  from '../../pages/CreateEvent'
import  EventPreview  from '../events/Eventpreview'
import { eventTypes } from '../../components/events/eventTypes'
import { DEFAULT_OTHER_COLOR } from '../../components/events/eventThemes'
import { useAuth } from '../../context/AuthContext'
import { getBrowserTimezone } from '../../utils/timezones'

export default function EventFormWithPreview() {
  const { user } = useAuth()
  const [form, setForm] = useState({
		title: "",
		type: eventTypes[0],
		customType: '',
		otherColor: DEFAULT_OTHER_COLOR,
		date: "",
		start_time: "",
		endTime: "",
		endDate: "",
		timezone: getBrowserTimezone(),
		location: "",
		hasCapacity: "no",
		capacity: "",
		hasMeals: "",
		meals: [],
		attire: "",
		coHost: "",
		comments: "",
	});
 
	return (
		<div className="event-form-with-preview">
			<CreateEvent form={form} onChange={setForm} />
			<EventPreview form={form} host={user} />
		</div>
	);
}