import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../stores/useAppStore";
import {
  connect,
  loadDatasets,
  getDatasetStatus,
  type DatasetStatus,
} from "../api/client";

export default function ConnectPage() {
  const navigate = useNavigate();
  const connected = useAppStore((s) => s.connected);
  const setConnected = useAppStore((s) => s.setConnected);
  const datasetsLoaded = useAppStore((s) => s.datasetsLoaded);
  const setDatasetsLoaded = useAppStore((s) => s.setDatasetsLoaded);

  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState("8563");
  const [user, setUser] = useState("sys");
  const [password, setPassword] = useState("");
  const [useTls, setUseTls] = useState(false);
  const [skipTlsVerify, setSkipTlsVerify] = useState(false);
  const [tlsCert, setTlsCert] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [dataStatus, setDataStatus] = useState<DatasetStatus | null>(null);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConnecting(true);

    const formData = new FormData();
    formData.append("host", host);
    formData.append("port", port);
    formData.append("user", user);
    formData.append("password", password);
    formData.append("use_tls", String(useTls));
    if (useTls && skipTlsVerify) {
      formData.append("skip_tls_verify", "true");
    }
    if (tlsCert && useTls && !skipTlsVerify) {
      formData.append("tls_cert", tlsCert);
    }

    try {
      const status = await connect(formData);
      setConnected({
        host: status.host!,
        port: status.port!,
        schema: status.schema_name!,
      });

      // Check if datasets already loaded
      try {
        const ds = await getDatasetStatus();
        setDataStatus(ds);
        setDatasetsLoaded(ds.loaded);
      } catch {
        // ignore — will check after load
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    } finally {
      setConnecting(false);
    }
  };

  const handleLoadDatasets = async () => {
    setLoadingData(true);
    setLoadErrors([]);

    try {
      const result = await loadDatasets();
      if (result.errors.length > 0) {
        setLoadErrors(result.errors);
      }
      const ds = await getDatasetStatus();
      setDataStatus(ds);
      setDatasetsLoaded(ds.loaded);
    } catch (err) {
      setLoadErrors([err instanceof Error ? err.message : "Failed to load datasets"]);
    } finally {
      setLoadingData(false);
    }
  };

  return (
    <div className="connect-page">
      <h1>Welcome, Navigator</h1>
      <p className="subtitle">
        Connect to your Exasol database to begin your mission aboard the starship
        Exasolia.
      </p>

      {!connected ? (
        <form onSubmit={handleConnect} className="card">
          <div className="form-row">
            <div className="form-group">
              <label>Host</label>
              <input
                className="form-input"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="localhost"
              />
            </div>
            <div className="form-group">
              <label>Port</label>
              <input
                className="form-input"
                type="number"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                placeholder="8563"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              className="form-input"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="sys"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              id="useTls"
              checked={useTls}
              onChange={(e) => setUseTls(e.target.checked)}
            />
            <label htmlFor="useTls" style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              Use TLS encryption
            </label>
          </div>

          {useTls && (
            <>
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="skipTlsVerify"
                  checked={skipTlsVerify}
                  onChange={(e) => setSkipTlsVerify(e.target.checked)}
                />
                <label htmlFor="skipTlsVerify" style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                  Skip certificate verification
                </label>
              </div>

              {skipTlsVerify && (
                <div style={{ fontSize: "0.8rem", color: "var(--warning, #e6a700)", marginTop: "-8px", marginBottom: "8px" }}>
                  Connection will be encrypted, but the server's identity will not be verified.
                </div>
              )}

              {!skipTlsVerify && (
                <div className="form-group">
                  <label>TLS Certificate (optional)</label>
                  <input
                    className="form-input"
                    type="file"
                    accept=".pem,.crt,.cer"
                    onChange={(e) => setTlsCert(e.target.files?.[0] ?? null)}
                  />
                </div>
              )}
            </>
          )}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={connecting || !host || !password}
            style={{ width: "100%" }}
          >
            {connecting ? (
              <>
                <span className="spinner" /> Connecting...
              </>
            ) : (
              "Connect to Exasol"
            )}
          </button>

          {error && <div className="connect-error">{error}</div>}
        </form>
      ) : (
        <>
          <div className="connect-success">
            Connected to Exasol successfully!
          </div>

          {datasetsLoaded ? (
            <div className="dataset-success">
              <div className="dataset-success-icon">{"\u2714"}</div>
              <div className="dataset-success-message">Mission data loaded!</div>

              <button
                className="btn-success-glow"
                onClick={() => navigate("/dashboard")}
              >
                Begin Mission
              </button>

              <button
                className="reload-link"
                onClick={() => setDatasetsLoaded(false)}
              >
                Reload Datasets
              </button>
            </div>
          ) : (
            <div className="dataset-section">
              <h3>Load Mission Data</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "12px" }}>
                Load the Space Explorer dataset into your database. This creates
                the SPACE_EXPLORER schema with 6 tables of space-themed data.
              </p>

              {dataStatus && (
                <div className="table-status-grid">
                  {Object.entries(dataStatus.tables).map(([table, loaded]) => (
                    <div
                      key={table}
                      className={`table-status-item ${loaded ? "loaded" : ""}`}
                    >
                      {loaded ? "\u2713" : "\u2717"} {table}
                    </div>
                  ))}
                </div>
              )}

              {loadErrors.length > 0 && (
                <div className="connect-error" style={{ marginTop: "12px" }}>
                  {loadErrors.map((err, i) => (
                    <div key={i}>{err}</div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
                <button
                  className="btn btn-primary"
                  onClick={handleLoadDatasets}
                  disabled={loadingData}
                >
                  {loadingData ? (
                    <>
                      <span className="spinner" /> Loading...
                    </>
                  ) : (
                    "Load Datasets"
                  )}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
