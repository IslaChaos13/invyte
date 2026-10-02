import waxSeal from '../../assets/I-seal.png';

export default function InvitationEnvelope({ theme, onOpen, opening }) {
	return (
		<button
			type="button"
			className={`envelope-wrapper ${opening ? 'envelope-opening' : ''}`}
			onClick={onOpen}
			aria-label="Open invitation"
		>
			<span className="envelope" style={{ '--envelope-accent': theme.accentColor }}>
				<span className="envelope-body"></span>
				<span className="envelope-flap"></span>
				<span className="envelope-seal">
					<img src={waxSeal} alt="" className="envelope-seal-icon" />
				</span>
			</span>
			<span className="envelope-caption">Tap to open</span>
		</button>
	);
}
