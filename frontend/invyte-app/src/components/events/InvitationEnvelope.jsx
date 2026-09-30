// A round wax-seal medallion with a decorative "I" monogram, used as the
// ornament on the invitation envelope's flap.
function WaxSealIcon({ accent }) {
	return (
		<svg viewBox="0 0 100 100" className="envelope-seal-icon" aria-hidden="true">
			<defs>
				<radialGradient id="envelope-seal-gloss" cx="38%" cy="32%" r="70%">
					<stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
					<stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
					<stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
				</radialGradient>
			</defs>
			<circle cx="50" cy="50" r="46" fill={accent} />
			<circle cx="50" cy="50" r="46" fill="url(#envelope-seal-gloss)" />
			<circle cx="50" cy="50" r="46" fill="none" stroke="#000000" strokeOpacity="0.2" strokeWidth="1.5" />
			<circle cx="50" cy="50" r="38" fill="none" stroke="#000000" strokeOpacity="0.15" strokeWidth="1" />
			<text
				x="50"
				y="53"
				textAnchor="middle"
				dominantBaseline="middle"
				fontFamily="var(--font-serif)"
				fontStyle="italic"
				fontWeight="700"
				fontSize="46"
				fill="#000000"
				fillOpacity="0.3"
			>
				I
			</text>
		</svg>
	);
}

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
					<WaxSealIcon accent={theme.accentColor} />
				</span>
			</span>
			<span className="envelope-caption">Tap to open</span>
		</button>
	);
}
