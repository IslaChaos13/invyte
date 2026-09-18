import { useState } from "react";
import { BASE_URL } from "../../api/auth";

export default function CohostPicker({ selected, onAdd, onRemove }) {
	const [search, setSearch] = useState("");
	const [results, setResults] = useState([]);

	async function handleSearch(e) {
		const value = e.target.value;
		setSearch(value);

		if (!value.trim()) {
			setResults([]);
			return;
		}

		const res = await fetch(
			`${BASE_URL}/users/hosts?search=${encodeURIComponent(value)}`,
			{ credentials: "include" },
		);

		if (!res.ok) return;
		const data = await res.json();
		setResults(data.users);
	}

	return (
		<div className="cohost-picker">
			<input
				type="text"
				value={search}
				onChange={handleSearch}
				placeholder="Search hosts by name"
			/>

			{results.length > 0 && (
				<ul>
					{results
						.filter((user) => !selected.some((s) => s.id === user.id))
						.map((user) => (
							<li key={user.id}>
								<span>
									{user.first_name} {user.last_name}
								</span>
								<button type="button" onClick={() => onAdd(user)}>
									Add
								</button>
							</li>
						))}
				</ul>
			)}

			{selected.length > 0 && (
				<ul>
					{selected.map((user) => (
						<li key={user.id}>
							<span>
								{user.first_name} {user.last_name}
							</span>
							<button type="button" onClick={() => onRemove(user.id)}>
								Remove
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
