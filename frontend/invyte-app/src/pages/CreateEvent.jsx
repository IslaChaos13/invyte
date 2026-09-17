import { useState } from "react";
import { Link } from "react-router-dom";
import { eventTypes } from '../components/events/eventTypes'
import FormField from "../components/common/FormField";
import MultiSelectWithCustom from "../components/common/MultipleSelectCustom";

const mealOptions = ['Chicken', 'Steak/Beef', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Kids Menu', 'Snacks', 'Continental Breakfast']

export default function CreateEvent({ form, onChange }) {
	const [submitted, setSubmitted] = useState(false);

	function handleChange(e) {
		onChange({ ...form, [e.target.name]: e.target.value });
	}

	function handleSubmit(e) {
		e.preventDefault();
		setSubmitted(true);
	}

	return (
		<div className="create-event">
			<header className="create-event-header">
				<Link className="back-link" to="/host/dashboard">
					‹ Back to Dashboard
				</Link>
				<h1>Create Event</h1>
			</header>

			<form className="create-event-form" onSubmit={handleSubmit}>
				<label className="form-field">
					<span>Event Title</span>
					<input
						name="title"
						type="text"
						value={form.title}
						onChange={handleChange}
					/>
				</label>

				<label className="form-field">
					<span>Event Type</span>
					<select name="type" value={form.type} onChange={handleChange}>
						{eventTypes.map((type) => (
							<option key={type} value={type}>
								{type}
							</option>
						))}
					</select>
				</label>

				{form.type?.toLowerCase() === 'other' && (
					<FormField
						id='customType'
						name='customType'
						label='Custom Event Type'
						type='text'
						hint='e.g. Fundraiser '
						value={form.customType || ' '}
						onChange={handleChange}
					/>
				)}

				<div className="form-row">
					<label className="form-field">
						<span>Date</span>
						<input
							name="date"
							type="date"
							value={form.date}
							onChange={handleChange}
						/>
					</label>

					<label className="form-field">
						<span>Start Time</span>
						<input
							name="start_time"
							type="time"
							value={form.start_time}
							onChange={handleChange}
						/>
					</label>

					<FormField
						id='end_time'
						label='End Time'
						name='end_time'
						type='time'
						value={form.end_time}
						onChange={handleChange}
					/>



				</div>

				<label className="form-field">
					<span>Location</span>
					<input
						name="location"
						type="text"
						value={form.location}
						onChange={handleChange}
					/>
				</label>

				<label className="form-field">
					<span>Capacity</span>
					<input
						name="capacity"
						type="number"
						min="1"
						value={form.capacity}
						onChange={handleChange}
					/>
				</label>

				<FormField
					label='Are there meal options for this event?'
					as='select'
					name='hasMeals'
					value={form.hasMeals || 'no'}
					onChange={handleChange}
				>
					<option value='no'>No</option>
					<option value='yes'>Yes</option>
				</FormField>


			{form.hasMeals === 'yes' && (
				<MultiSelectWithCustom 
				label='Meal Options'
				options={mealOptions}
				selected={form.meals || []}
				onChange={(updatedMeals) => onChange({...form, meals: updatedMeals})}
				/>
			)}


				<label className="form-field">
					<span>Recommended Attire</span>
					<input
						name="attire"
						type="text"
						value={form.attire}
						onChange={handleChange}
					/>
				</label>

				<label className="form-field">
					<span>Co-Host Information</span>
					<input
						name="coHost"
						type="text"
						value={form.coHost}
						onChange={handleChange}
					/>
				</label>

				<label className="form-field">
					<span>Additional Comments / Instructions</span>
					<textarea
						name="comments"
						value={form.comments}
						onChange={handleChange}
					></textarea>
				</label>

				<button className="submit-btn" type="submit">
					Create Event
				</button>

				{submitted && (
					<p className="submit-note">
						Event details saved locally. Server submission isn't connected
						yet.
					</p>
				)}
			</form>
		</div>
	);
}
