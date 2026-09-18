import LoginForm from '../components/auth/LoginForm'
import RSVPlookup from '../components/rsvp/RSVPlookup';
import '../App.css';
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { hero } from '../assets/assetindex'

export default function InvytePortal() {
	const location = useLocation();
	const message = location.state?.message
	const [showMessage, setShowMessage] = useState(!!message)
	const navigate = useNavigate()

	useEffect(() => {
		if (!message) return;
		const timer = setTimeout(() => {
			setShowMessage(false)
		}, 10000)

		return () => clearTimeout(timer)
	}, [message])

	return (
		<>
			<div className=' fixed top-4 left-1/2 -translate-x-1/2 z-50'>
				{message && showMessage && (
					<div role="alert" className="alert alert-success">
						<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<span>{message}</span>
					</div>
				)}
 
			</div>
			<div className="min-h-screen flex items-center justify-center p-6" style={{ position: 'relative' }}>
 
				<div
					style={{
						position: 'absolute',
						inset: 0,
						backgroundImage: `url(${hero})`,
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						backgroundRepeat: 'no-repeat',
						opacity: 0.25,
						zIndex: 0,
					}}
				/>
 
				<div className='panel' style={{ position: 'relative', zIndex: 1 }}>
 
 
					<div className="card w-full max-w-4xl bg-base-200 shadow-xl">
						<div className="card-body">
							<div className="text-center mb-8">
								<h1 className="text-4xl font-semibold">INVYTE PORTAL</h1>
							</div>
							<div className="flex flex-col lg:flex-row items-stretch gap-6">
								<div className="flex-1 w-full space-y-3">
									<LoginForm />
 
									<div className="text-sm text-base-content/70 space-y-1 pt-2 text-center">
										<p className="text-secondary">
											Don't have an account? 	</p>
										<a className="link link-hover" onClick={() => navigate('/register')}>Create an account</a>
										{" | "}
										<a className="link link-hover" onClick={() => navigate('/forgot-password')}>Forgot password?</a>
 
									</div>
								</div>
 
								<div className="divider divider-primary lg:divider-horizontal">OR</div>
 
								<RSVPlookup />
 
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}