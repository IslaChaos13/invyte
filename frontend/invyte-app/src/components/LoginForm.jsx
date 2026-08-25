import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";

export default function LoginForm() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const { setLoggedIn, setUser } = useContext(UserContext);
	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		try {
			const response = await fetch("http://localhost:8000/api/auth/login", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email, password }),
				credentials: "include",
			});

			const data = await response.json();

			if (response.ok) {
				setLoggedIn(true);
				setUser(data.user);
				navigate("/me");
			} else {
				setError(data.message || "Login failed");
			}
		} catch (err) {
			setError("An error occurred. Please try again.");
		}
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-3">
			<h2 className="text-lg font-medium">Sign in</h2>
			<p>Manage your events on your account</p>

			{error && <div className="text-red-500">{error}</div>}

			<label className="form-control w-full">
				<div className="label">
					<span className="label-text">EMAIL</span>
				</div>
				<input
					id="email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="email@example.com"
					className="input input-bordered w-full"
				/>
			</label>

			<label className="form-control w-full">
				<div className="label">
					<span className="label-text">PASSWORD</span>
				</div>
				<input
					id="password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="********"
					className="input input-bordered w-full"
				/>
			</label>

			<button className="btn btn-primary w-full" type="submit">
				Sign In
			</button>
		</form>
	);
}