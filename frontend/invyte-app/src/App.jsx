import "./App.css";
import { Routes, Route } from "react-router-dom";
import InvytePortal from "./pages/InvytePortal";
import ProtectedRoute from "./components/ProtectedRoute";
import UserProfile from "./pages/UserProfile";

function App() {


	return (
	
			<Routes>
				<Route path="/" element={<InvytePortal />} />
				<Route path="/me" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
			</Routes>

	);
}

export default App;
