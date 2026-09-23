import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from '../../context/AuthContext'
import FormField from '../common/FormField'


export default function LoginForm() {

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const { login } = useAuth();
	const navigate = useNavigate();

	const [searchParams] = useSearchParams();
	const rawRedirect = searchParams.get('redirect');

	const redirectTo =
		rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
			? rawRedirect
			: null;

	const handleSubmit = async (e) => {
		e.preventDefault();

		setError("");
		setSubmitting(true);
		try {
			const data = await login(email, password);

			if (redirectTo) {
				navigate(redirectTo);
				return;
			}

			if (data.user.role === "admin") {
				navigate("/admin/users");
			} else if (data.user.role === "host") {
				navigate("/host/dashboard");
			} else {
				navigate(`/users/${data.user.id}`);
			}
		} catch (err) {
			setError(err.message);
		} finally {
			setSubmitting(false);
		}
	};


	return (
		<form onSubmit={handleSubmit} className="bg-base-200 space-y-3">
			<h2 className="text-xl font-medium text-center text-primary">SIGN IN</h2>
			<p className='text-sm font-small text-center text-secondary'>Manage your events on your account</p>

			{error && <div className="text-red-500">{error}</div>}

			<FormField
				label='Email'
				id='email'
				type='email'
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				placeholder="email@example.com"
				className='input input bordered w-full text-center'

			/>

			<FormField
				label='Password'
				id='password'
				type='password'
				value={password}
				onChange={(e) => setPassword(e.target.value)}
				placeholder="********"
				className='input input bordered w-full text-center'

			/>

			<button className="btn btn-primary w-full" type="submit" disabled={submitting}>
				{submitting ? "Signing in..." : "Sign In"}
			</button>
		</form>
	);
}