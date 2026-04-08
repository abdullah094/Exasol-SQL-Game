import { Routes, Route, Navigate } from "react-router-dom";
import { useAppStore } from "./stores/useAppStore";
import Navbar from "./components/Navbar";
import ConnectPage from "./pages/ConnectPage";
import DashboardPage from "./pages/DashboardPage";
import ChallengePage from "./pages/ChallengePage";

export default function App() {
  const connected = useAppStore((s) => s.connected);

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/connect" element={<ConnectPage />} />
          <Route
            path="/dashboard"
            element={connected ? <DashboardPage /> : <Navigate to="/connect" />}
          />
          <Route
            path="/challenge/:id"
            element={connected ? <ChallengePage /> : <Navigate to="/connect" />}
          />
          <Route path="*" element={<Navigate to="/connect" />} />
        </Routes>
      </main>
    </div>
  );
}
