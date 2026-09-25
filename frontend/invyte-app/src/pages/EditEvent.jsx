import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { BASE_URL } from "../api/auth";
import CohostPicker from "../components/events/CohostPicker";
import AppLayout from "../layouts/AppLayout";
import MultiSelectWithCustom from '../components/common/MultipleSelectCustom'
import FormField from "../components/common/FormField";
import { eventTypes } from "../components/events/eventTypes";
import { themeKeyForType } from "../components/events/eventThemes";
import {
	NO_CAPACITY_LIMIT,
	isUnlimitedCapacity,
	validateCapacity,
} from "../utils/capacity";

const timeOptions = Array.from({ length: 96 }, (_, i) => {
	const hours24 = Math.floor(i / 4);
	const minutes = (i % 4) * 15;
	const value = `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
	const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
	const ampm = hours24 < 12 ? "AM" : "PM";
	const label = `${hours12}:${String(minutes).padStart(2, "0")} ${ampm}`;
	return { value, label };
});

export default function EditEvent() {

	const mealOptions = [
		"Chicken",
		"Steak/Beef",
		"Vegetarian",
		"Vegan",
		"Gluten-Free",
		"Kids Menu",
		"Snacks",
		"Continental Breakfast",
	];

	const { eventId } = useParams();
	const navigate = useNavigate();

	const [form, setForm] = useState({
		name: "",
		type: eventTypes[0],
		customType: "",
		description: "",
		event_date: "",
		start_time: "",
		end_time: "",
		location: "",
		hasCapacity: "no",
		capacity: "",
		share_code: "",
		hasMeals: 'no',
		meals: [],
		attire: "",
	});
	const [cohosts, setCohosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);
	const [cohostError, setCohostError] = useState("");
	const [capacityError, setCapacityError] = useState("");
	const hasCapacity = form.hasCapacity === "yes";

	useEffect(() => {
		async function loadEvent() {
			try {
				const res = await fetch(`${BASE_URL}/events/${eventId}`, {
					credentials: "include",
				});
				if (!res.ok) throw new Error("Failed to load event");
				const data = await res.json();
				const savedType = data.event.type || "";
				const isCustomType = savedType && !eventTypes.includes(savedType);
				setForm({
					name: data.event.name || "",
					type: isCustomType ? "Other" : savedType || eventTypes[0],
					customType: isCustomType ? savedType : "",
					description: data.event.description || "",
					event_date: String(data.event.event_date).slice(0, 10),
					start_time: String(data.event.start_time).slice(0, 5),
					end_time: data.event.end_time
						? String(data.event.end_time).slice(0, 5)
						: "",
					location: data.event.location || "",
					hasCapacity:
						data.event.capacity && !isUnlimitedCapacity(data.event.capacity)
							? "yes"
							: "no",
					capacity:
						data.event.capacity && !isUnlimitedCapacity(data.event.capacity)
							? String(data.event.capacity)
							: "",
					share_code: data.event.share_code || "",
					hasMeals: data.event.has_meals ? 'yes' : 'no',
					meals: data.event.meals || [],
					attire: data.event.attire || "",
				});
			} catch (err) {
				setError(err.message);
			} finally {
				setLoading(false);
			}
		}
		loadEvent();
	}, [eventId]);

	useEffect(() => {
		async function loadCohosts() {
			const res = await fetch(`${BASE_URL}/events/${eventId}/cohosts`, {
				credentials: "include",
			});
			if (!res.ok) return;
			const data = await res.json();
			setCohosts(data.cohosts);
		}
		loadCohosts();
	}, [eventId]);

	function handleChange(e) {
		setForm({ ...form, [e.target.name]: e.target.value });
	}

	function handleCapacityChange(e) {
		setCapacityError("");
		setForm({ ...form, capacity: e.target.value });
	}

	function handleHasCapacityChange(e) {
		setCapacityError("");
		setForm({ ...form, hasCapacity: e.target.value, capacity: "" });
	}

	async function addCohost(user) {
		setCohostError("");
		try {
			const res = await fetch(`${BASE_URL}/events/${eventId}/cohosts`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ user_id: user.id }),
			});
			if (!res.ok) throw new Error();
			setCohosts([...cohosts, user]);
		} catch {
			setCohostError("Could not add that co-host.");
		}
	}

	async function removeCohost(userId) {
		setCohostError("");
		try {
			const res = await fetch(
				`${BASE_URL}/events/${eventId}/cohosts/${userId}`,
				{ method: "DELETE", credentials: "include" },
			);
			if (!res.ok) throw new Error();
			setCohosts(cohosts.filter((c) => c.id !== userId));
		} catch {
			setCohostError("Could not remove that co-host.");
		}
	}

	async function handleSubmit(e) {
		e.preventDefault();
		if (hasCapacity) {
			const capacityMessage = validateCapacity(form.capacity);
			if (capacityMessage) {
				setCapacityError(capacityMessage);
				return;
			}
		}
		setSaving(true);
		setError("");
		try {
			const res = await fetch(`${BASE_URL}/events/${eventId}`, {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({
					name: form.name,
					description: form.description,
					event_date: form.event_date,
					start_time: form.start_time,
					end_time: form.end_time,
					location: form.location,
					capacity: hasCapacity ? Number(form.capacity) : NO_CAPACITY_LIMIT,
					type: form.type === "Other" ? form.customType : form.type,
					theme: themeKeyForType(form.type),
					attire: form.attire,
					has_meals: form.hasMeals === "yes",
					meals: form.hasMeals === "yes" ? form.meals : [],
				}),
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || "Failed to update event");
			setSaved(true);
			navigate('/host/dashboard');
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
		<AppLayout showSidebar={true}>
			<div className="create-event">
				<header className="create-event-header">
					<Link className="back-link" to="/host/dashboard">
						‹ Back to Dashboard
					</Link>
					<h1>Edit Event</h1>
				</header>

				<form className="create-event-form" onSubmit={handleSubmit} noValidate>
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
						<span>Event Type</span>
						<select name="type" value={form.type} onChange={handleChange}>
							{eventTypes.map((type) => (
								<option key={type} value={type}>
									{type}
								</option>
							))}
						</select>
					</label>

					{form.type === "Other" && (
						<FormField
							id="customType"
							name="customType"
							label="Custom Event Type"
							type="text"
							hint="e.g. Fundraiser"
							value={form.customType}
							onChange={handleChange}
						/>
					)}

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
							<select
								name="start_time"
								value={form.start_time}
								onChange={handleChange}
							>
								{timeOptions.map((opt) => (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								))}
							</select>
						</label>

						<label className="form-field">
							<span>End Time</span>
							<select
								name="end_time"
								value={form.end_time}
								onChange={handleChange}
							>
								{timeOptions.map((opt) => (
									<option key={opt.value} value={opt.value}>
										{opt.label}
									</option>
								))}
							</select>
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

					<div className="form-field capacity-row">
						<span id="capacity-question">Does this event have a capacity limit?</span>
						{hasCapacity && <label htmlFor="capacity-input">Maximum capacity</label>}
						<div
							className="capacity-options"
							role="radiogroup"
							aria-labelledby="capacity-question"
						>
							<label>
								<input
									type="radio"
									name="hasCapacity"
									value="yes"
									checked={hasCapacity}
									onChange={handleHasCapacityChange}
								/>{" "}
								Yes
							</label>
							<label>
								<input
									type="radio"
									name="hasCapacity"
									value="no"
									checked={!hasCapacity}
									onChange={handleHasCapacityChange}
								/>{" "}
								No
							</label>
						</div>
						{hasCapacity && (
							<input
								id="capacity-input"
								name="capacity"
								type="number"
								min="1"
								step="1"
								value={form.capacity}
								onChange={handleCapacityChange}
								aria-invalid={capacityError ? "true" : undefined}
							/>
						)}
					</div>

					{capacityError && (
						<p className="submit-note" role="alert">
							{capacityError}
						</p>
					)}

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
							onChange={(updatedMeals) => setForm({ ...form, meals: updatedMeals })} />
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
						<span>Co-Hosts</span>
						<CohostPicker selected={cohosts} onAdd={addCohost} onRemove={removeCohost} />
						{cohostError && <p className="submit-note">{cohostError}</p>}
					</label>

					<button className="submit-btn" type="submit" disabled={saving}>
						{saving ? "Saving..." : "Save Changes"}
					</button>

					{error && <p className="submit-note">{error}</p>}
					{saved && <p className="submit-note">Event updated.</p>}
				</form>
			</div>
		</AppLayout>
	);
}
