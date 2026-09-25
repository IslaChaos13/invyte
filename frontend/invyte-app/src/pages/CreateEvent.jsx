import { useState } from "react";
import { Link } from "react-router-dom";
import { eventTypes } from "../components/events/eventTypes";
import { themeKeyForType } from "../components/events/eventThemes";
import FormField from "../components/common/FormField";
import MultiSelectWithCustom from "../components/common/MultipleSelectCustom";
import CohostPicker from "../components/events/CohostPicker";
import { BASE_URL } from "../api/auth";
import { validateEmail } from "../utils/validation";
import { NO_CAPACITY_LIMIT, validateCapacity } from "../utils/capacity";
import AppLayout from '../layouts/AppLayout'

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

const timeOptions = Array.from({ length: 96 }, (_, i) => {
	const hours24 = Math.floor(i / 4);
	const minutes = (i % 4) * 15;
	const value = `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
	const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
	const ampm = hours24 < 12 ? "AM" : "PM";
	const label = `${hours12}:${String(minutes).padStart(2, "0")} ${ampm}`;
	return { value, label };
});

export default function CreateEvent({ form, onChange }) {
	const [invitees, setInvitees] = useState("");
	const [cohosts, setCohosts] = useState([]);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [cohostError, setCohostError] = useState("");
	const [createdEvent, setCreatedEvent] = useState(null);
	const [inviteResults, setInviteResults] = useState([]);
	const [skippedEmails, setSkippedEmails] = useState([]);
	const [copied, setCopied] = useState(false);
	const [capacityError, setCapacityError] = useState("");
	const hasCapacity = form.hasCapacity === "yes";

	function handleChange(e) {
		onChange({ ...form, [e.target.name]: e.target.value });
	}

	function handleCapacityChange(e) {
		setCapacityError("");
		onChange({ ...form, capacity: e.target.value });
	}

	function handleHasCapacityChange(e) {
		setCapacityError("");
		onChange({ ...form, hasCapacity: e.target.value, capacity: "" });
	}

	function addCohost(user) {
		if (cohosts.some((c) => c.id === user.id)) return;
		const next = [...cohosts, user];
		setCohosts(next);
		onChange({
			...form,
			coHost: next.map((c) => `${c.first_name} ${c.last_name}`).join(", "),
		});
	}

	function removeCohost(userId) {
		const next = cohosts.filter((c) => c.id !== userId);
		setCohosts(next);
		onChange({
			...form,
			coHost: next.map((c) => `${c.first_name} ${c.last_name}`).join(", "),
		});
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
		setSubmitting(true);
		setError("");
		setCohostError("");

		try {
			const res = await fetch(`${BASE_URL}/events`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({
					name: form.title,
					description: form.comments,
					event_date: form.date,
					start_time: form.start_time,
					end_time: form.endTime,
					location: form.location,
					capacity: hasCapacity ? Number(form.capacity) : NO_CAPACITY_LIMIT,
					type: form.type === "Other" ? form.customType : form.type,
					attire: form.attire,
					has_meals: form.hasMeals === "yes",
					meals: form.hasMeals === "yes" ? form.meals : [],
					theme: themeKeyForType(form.type),
				}),
			});

			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data.message || "Failed to create event");
			setCreatedEvent(data.event);

			for (const cohost of cohosts) {
				try {
					const cohostRes = await fetch(
						`${BASE_URL}/events/${data.event.id}/cohosts`,
						{
							method: "POST",
							headers: { "Content-Type": "application/json" },
							credentials: "include",
							body: JSON.stringify({ user_id: cohost.id }),
						},
					);
					if (!cohostRes.ok) throw new Error();
				} catch {
					setCohostError("Event was created, but adding a co-host failed.");
				}
			}

			const enteredEmails = invitees
				.split(",")
				.map((email) => email.trim())
				.filter((email) => email);

			const emails = enteredEmails.filter((email) => !validateEmail(email));
			const invalidEmails = enteredEmails.filter((email) =>
				validateEmail(email),
			);
			setSkippedEmails(invalidEmails);

			const results = [];
			for (const email of emails) {
				try {
					const inviteRes = await fetch(
						`${BASE_URL}/events/${data.event.id}/invite`,
						{
							method: "POST",
							headers: { "Content-Type": "application/json" },
							credentials: "include",
							body: JSON.stringify({ email }),
						},
					);
					results.push({ email, ok: inviteRes.ok });
				} catch {
					results.push({ email, ok: false });
				}
			}
			setInviteResults(results);
		} catch (err) {
			setError(err.message);
		} finally {
			setSubmitting(false);
		}
	}

	function copyLink() {
		const url = `${window.location.origin}/invite/${createdEvent.share_code}`;
		navigator.clipboard.writeText(url);
		setCopied(true);
	}

	if (createdEvent) {
		return (
			<div className="create-event">
				<header className="create-event-header">
					<Link className="back-link" to="/host/dashboard">
						‹ Back to Dashboard
					</Link>
					<h1>Event Created</h1>
				</header>

				<div className="create-event-form">
					<p className="submit-note">
						"{createdEvent.name}" was created successfully.
					</p>

					{cohostError && <p className="submit-note">{cohostError}</p>}

					{inviteResults.map((result) => (
						<p className="submit-note" key={result.email}>
							{result.email}:{" "}
							{result.ok ? "Invitation sent" : "Invitation failed"}
						</p>
					))}

					{skippedEmails.length > 0 && (
						<p className="submit-note">
							Skipped invalid email{skippedEmails.length > 1 ? "s" : ""}:{" "}
							{skippedEmails.join(", ")}
						</p>
					)}

					<button className="submit-btn" type="button" onClick={copyLink}>
						{copied ? "Link Copied" : "Copy Link"}
					</button>
				</div>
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
						<h1>Create Event</h1>
					</header>

					<form className="create-event-form" onSubmit={handleSubmit} noValidate>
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

						{form.type?.toLowerCase() === "other" && (
							<FormField
								id="customType"
								name="customType"
								label="Custom Event Type"
								type="text"
								hint="e.g. Fundraiser"
								value={form.customType || ""}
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
									name="endTime"
									value={form.endTime}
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
							label="Are there meal options for this event?"
							as="select"
							name="hasMeals"
							value={form.hasMeals || "no"}
							onChange={handleChange}
						>
							<option value="no">No</option>
							<option value="yes">Yes</option>
						</FormField>

						{form.hasMeals === "yes" && (
							<MultiSelectWithCustom
								label="Meal Options"
								options={mealOptions}
								selected={form.meals || []}
								onChange={(updatedMeals) => onChange({ ...form, meals: updatedMeals })}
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
							<span>Co-Hosts</span>
							<CohostPicker
								selected={cohosts}
								onAdd={addCohost}
								onRemove={removeCohost}
							/>
						</label>

						<label className="form-field">
							<span>Invitee Emails</span>
							<input
								type="text"
								value={invitees}
								onChange={(e) => setInvitees(e.target.value)}
								placeholder="email@example.com, another@example.com"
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

						<button className="submit-btn" type="submit" disabled={submitting}>
							{submitting ? "Creating..." : "Create Event"}
						</button>

						{error && <p className="submit-note">{error}</p>}
					</form>
				</div>
			
		</AppLayout>
	);
}