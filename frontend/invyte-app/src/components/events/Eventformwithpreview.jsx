import { useState } from 'react';
import  CreateEvent  from '../../pages/CreateEvent'
import  EventPreview  from '../events/Eventpreview'
import { eventTypes } from '../../components/events/eventTypes'


export default function EventFormWithPreview() {
  
  const [form, setForm] = useState({
		title: "",
		type: eventTypes[0],
		customType: '',
		date: "",
<<<<<<< HEAD
		start_time: "",
		end_time: "",
=======
		time: "",
		endTime: "",
>>>>>>> origin
		location: "",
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
			<EventPreview form={form} />
		</div>
	);
}