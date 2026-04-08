import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../stores/useAppStore";
import { disconnect } from "../api/client";

export default function Navbar() {
  const connected = useAppStore((s) => s.connected);
  const connectionInfo = useAppStore((s) => s.connectionInfo);
  const setDisconnected = useAppStore((s) => s.setDisconnected);
  const navigate = useNavigate();

  const handleDisconnect = async () => {
    try {
      await disconnect();
    } catch {
      // ignore
    }
    setDisconnected();
    navigate("/connect");
  };

  return (
    <nav className="navbar">
      <Link to={connected ? "/dashboard" : "/connect"} className="navbar-brand">
        Exasol Space Explorer
      </Link>
      <div className="navbar-status">
        <span className={`status-dot ${connected ? "connected" : ""}`} />
        {connected && connectionInfo ? (
          <>
            <span>{connectionInfo.host}:{connectionInfo.port}</span>
            <button className="btn btn-danger" onClick={handleDisconnect} style={{ padding: "4px 12px", fontSize: "0.8rem" }}>
              Disconnect
            </button>
          </>
        ) : (
          <span>Not connected</span>
        )}
      </div>
    </nav>
  );
}
