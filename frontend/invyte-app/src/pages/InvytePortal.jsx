import LoginForm from "../components/LoginForm";
import RSVPlookup from "../components/RSVPlookup";
import '../App.css';
import { useNavigate } from "react-router-dom";

export default function InvytePortal() {
	const navigate = useNavigate()	
	return (
		<div
			className="min-h-screen bg-base-200 flex items-center justify-center p-6 rounded-box"

		>
			<div className='panel'>

			
			<div className="card w-full max-w-4xl bg-base-100 shadow-xl">
				<div className="card-body">
					<div className="text-center mb-8">
						<h1 className="text-4xl font-semibold">INVYTE PORTAL</h1>
					</div>
					<div className="flex flex-col lg:flex-row items-stretch gap-6">
						<div className="flex-1 w-full space-y-3">
							<LoginForm />

							<div className="text-sm text-base-content/70 space-y-1 pt-2 text-center text-primary-content">
								<p text-primary-content>
									Don't have an account? 	</p>
									<a className="link link-hover" onClick={ ()=>navigate('/register') }>Create an account</a>
									{" | "}
									<a className="link link-hover" onClick={ () => navigate('/forgot-password') }>Forgot password?</a>
							
							</div>
						</div>

						<div className="divider divider-primary lg:divider-horizontal">OR</div>

<RSVPlookup />
					
						</div>
					</div>
				</div>
			</div>
	</div>
	);
}