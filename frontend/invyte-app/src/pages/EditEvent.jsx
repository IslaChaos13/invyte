import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import "./CreateEvent.css";

export default function EditEvent() {
	const { id } = useParams();

	const [form, setForm] = useState({
		name: "",
		description: "",
		event_date: "",
		start_time: "",
		location: "",
		capacity: "",
		share_code: "",
	});
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);

	useEffect(() => {
		async function loadEvent() {
			try {
				const res = await fetch(`${BASE_URL}/events/${id}`, {
					credentials: "include",
				});
				if (!res.ok) throw new Error("Failed to load event");
				const data = await res.json();
				setForm({
					name: data.event.name || "",
					description: data.event.description || "",
					event_date: String(data.event.event_date).slice(0, 10),
					start_time: String(data.event.start_time).slice(0, 5),
					location: data.event.location || "",
					capacity: data.event.capacity || "",
					share_code: data.event.share_code || "",
				});
			} catch (err) {
				setError(err.message);
			} finally {
				setLoading(false);
			}
		}
		loadEvent();
	}, [id]);

	function handleChange(e) {
		setForm({ ...form, [e.target.name]: e.target.value });
	}

	async function handleSubmit(e) {
		e.preventDefault();
		setSaving(true);
		setError("");
		try {
			const res = await fetch(`${BASE_URL}/events/${id}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify(form),
			});
			if (!res.ok) throw new Error("Failed to update event");
			setSaved(true);
		} catch (err) {
			setError(err.message);
		} finally {
			setSaving(false);
		}
	}

	if (loading) {
		return (
			<div className="create-event">
				<p>Loading event...</p>
			</div>
		);
	}

	return (
		<div className="create-event">
			<header className="create-event-header">
				<Link className="back-link" to="/dashboard">
					‹ Back to Dashboard
				</Link>
				<h1>Edit Event</h1>
			</header>

			<form className="create-event-form" onSubmit={handleSubmit}>
				<label className="form-field">
					<span>Event Title</span>
					<input
						name="name"
						type="text"
						value={form.name}
						onChange={handleChange}
					/>
				</label>

				<label className="form-field">
					<span>Description / Additional Comments</span>
					<textarea
						name="description"
						value={form.description}
						onChange={handleChange}
					></textarea>
				</label>

				<div className="form-row">
					<label className="form-field">
						<span>Date</span>
						<input
							name="event_date"
							type="date"
							value={form.event_date}
							onChange={handleChange}
						/>
					</label>

					<label className="form-field">
						<span>Time</span>
						<input
							name="start_time"
							type="time"
							value={form.start_time}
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

				<button className="submit-btn" type="submit" disabled={saving}>
					{saving ? "Saving..." : "Save Changes"}
				</button>

				{error && <p className="submit-note">{error}</p>}
				{saved && <p className="submit-note">Event updated.</p>}
			</form>
		</div>
	);
}
