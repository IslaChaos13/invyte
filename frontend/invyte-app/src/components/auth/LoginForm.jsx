import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from '../../context/AuthContext'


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
      const data = await login(email, password);

      if (data.user.role === "admin") {
        navigate("/admin/users");
      } else if (data.user.role === "host") {
        navigate("/dashboard");
      } else {
        navigate("/me");
      }
    } catch (err) {
      setError(err.message);
    }
  };


	return (
		<form onSubmit={handleSubmit} className="space-y-3">
			<h2 className="text-xl font-medium text-center text-primary">SIGN IN</h2>
			<p className='text-sm font-small text-center text-primary-content'>Manage your events on your account</p>

			{error && <div className="text-red-500">{error}</div>}

			<label className="form-control w-full">
				<div className="label">
					<span className="label-text p-2 text-secondary">EMAIL</span>
				</div>
				<input
					id="email"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="email@example.com"
					className="input input-bordered w-full text-center"
				/>
			</label>

			<label className="form-control w-full">
				<div className="label">
					<span className="label-text p-2 text-secondary">PASSWORD</span>
				</div>
				<input
					id="password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					placeholder="********"
					className="input input-bordered w-full p-2 text-center"
				/>
			</label>

			<button className="btn btn-primary w-full " type="submit">
				Sign In
			</button>
		</form>
	);
}