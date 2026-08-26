import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext'
import '../App.css';

export default function LoginForm() {

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const { login } = useAuth();
	const navigate = useNavigate();

		const handleSubmit = async (e) => {
		e.preventDefault();

		setError("");
 try {
      await login(email, password);
      navigate("/me");
    } catch (err) {
      setError(err.message);
    }
  };


	return (
		<form onSubmit={handleSubmit} className="space-y-3">
			<h2 className="text-lg font-medium text-center">SIGN IN</h2>
			<p className='text-sm font-small text-center'>Manage your events on your account</p>

			{error && <div className="text-red-500">{error}</div>}

			<label className="form-control w-full">
				<div className="label">
					<span className="label-text p-2 ">EMAIL</span>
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
					<span className="label-text p-2">PASSWORD</span>
				</div>
				<input
					id="password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="********"
					className="input input-bordered w-full p-2"
				/>
			</label>

			<button className="btn btn-primary w-full " type="submit">
				Sign In
			</button>
		</form>
	);
}