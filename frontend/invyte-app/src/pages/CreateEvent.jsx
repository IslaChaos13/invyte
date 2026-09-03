import { useState } from "react";
import { Link } from "react-router-dom";
import "./CreateEvent.css";

const eventTypes = [
	"Dinner",
	"Conference",
	"Training",
	"Professional Development",
	"Ceremony",
	"Meeting",
	"Other",
];

export default function CreateEvent() {
	const [form, setForm] = useState({
		title: "",
		type: eventTypes[0],
		date: "",
		time: "",
		location: "",
		capacity: "",
		meals: "",
		attire: "",
		coHost: "",
		comments: "",
	});
	const [submitted, setSubmitted] = useState(false);

	function handleChange(e) {
		setForm({ ...form, [e.target.name]: e.target.value });
	}

	function handleSubmit(e) {
		e.preventDefault();
		setSubmitted(true);
	}

	return (
		<div className="create-event">
			<header className="create-event-header">
				<Link className="back-link" to="/dashboard">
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
						<span>Time</span>
						<input
							name="time"
							type="time"
							value={form.time}
							onChange={handleChange}
						/>
					</label>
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

				<label className="form-field">
					<span>Meal Preferences / Options</span>
					<textarea
						name="meals"
						value={form.meals}
						onChange={handleChange}
					></textarea>
				</label>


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
