
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Signup from "./pages/Signup";
import Login from "./pages/Login";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/signup" />} />

                <Route path="/signup" element={<Signup />} />

                <Route path="/login" element={<Login />} />

                <Route
                    path="/dashboard"
                    element={<h1>Welcome to Sweety Dashboard!</h1>}
                />

                <Route path="*" element={<Navigate to="/signup" />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
