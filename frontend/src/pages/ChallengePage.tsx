import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppStore } from "../stores/useAppStore";
import {
  getChallenge,
  submitChallenge,
  type Challenge,
  type SubmitResponse,
} from "../api/client";
import SqlEditor from "../components/SqlEditor";
import ResultsTable from "../components/ResultsTable";
import StoryPanel from "../components/StoryPanel";
import SchemaExplorer from "../components/SchemaExplorer";

export default function ChallengePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const completeChallenge = useAppStore((s) => s.completeChallenge);
  const isCompleted = useAppStore((s) => s.isCompleted);

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [sqlValue, setSqlValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setResult(null);
    setSqlValue("");
    getChallenge(id)
      .then(setChallenge)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = useCallback(async () => {
    if (!id || !sqlValue.trim()) return;
    setSubmitting(true);
    try {
      const res = await submitChallenge(id, sqlValue);
      setResult(res);
      if (res.passed) {
        completeChallenge(id);
      }
    } catch (err) {
      setResult({
        passed: false,
        rule_results: [],
        reward_text: null,
        columns: null,
        rows: null,
        row_count: null,
        error: err instanceof Error ? err.message : "Submission failed",
      });
    } finally {
      setSubmitting(false);
    }
  }, [id, sqlValue, completeChallenge]);

  if (loading || !challenge) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "40px" }}>
        <span className="spinner" /> Loading mission...
      </div>
    );
  }

  const alreadyCompleted = isCompleted(challenge.id);

  // Determine next/prev challenge
  const parts = challenge.id.split("_");
  const num = parseInt(parts[1], 10);
  const prevId =
    num > 1
      ? `${parts[0]}_${String(num - 1).padStart(2, "0")}`
      : parts[0] === "medium"
        ? "easy_05"
        : parts[0] === "hard"
          ? "medium_05"
          : null;
  const nextId =
    num < 5
      ? `${parts[0]}_${String(num + 1).padStart(2, "0")}`
      : parts[0] === "easy"
        ? "medium_01"
        : parts[0] === "medium"
          ? "hard_01"
          : null;

  return (
    <div className="challenge-page">
      {/* Left panel */}
      <div className="challenge-left">
        <button
          className="btn"
          onClick={() => navigate("/dashboard")}
          style={{ alignSelf: "flex-start" }}
        >
          &larr; Back to missions
        </button>

        <StoryPanel challenge={challenge} />
        <SchemaExplorer tablesUsed={challenge.tables_used} />

        {/* Navigation */}
        <div style={{ display: "flex", gap: "8px" }}>
          {prevId && (
            <button
              className="btn"
              onClick={() => navigate(`/challenge/${prevId}`)}
              style={{ flex: 1 }}
            >
              &larr; Previous
            </button>
          )}
          {nextId && (
            <button
              className="btn"
              onClick={() => navigate(`/challenge/${nextId}`)}
              style={{ flex: 1 }}
            >
              Next &rarr;
            </button>
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="challenge-right">
        <div className="editor-section">
          <div className="editor-toolbar">
            <span>SQL Editor</span>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Ctrl+Enter to run
              </span>
              {alreadyCompleted && (
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--accent-green)",
                    fontWeight: 600,
                  }}
                >
                  COMPLETED
                </span>
              )}
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={submitting || !sqlValue.trim()}
                style={{ padding: "4px 16px", fontSize: "0.8rem" }}
              >
                {submitting ? (
                  <>
                    <span className="spinner" /> Running...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </div>
          <SqlEditor
            value={sqlValue}
            onChange={setSqlValue}
            onSubmit={handleSubmit}
          />
        </div>

        <ResultsTable
          columns={result?.columns ?? null}
          rows={result?.rows ?? null}
          rowCount={result?.row_count ?? null}
          error={result?.error ?? null}
        />

        {/* Validation results */}
        {result && result.rule_results.length > 0 && (
          <div className="validation-results">
            {result.rule_results.map((r, i) => (
              <div
                key={i}
                className={`validation-rule ${r.passed ? "passed" : "failed"}`}
              >
                <span className="validation-icon">
                  {r.passed ? "\u2713" : "\u2717"}
                </span>
                {r.message}
              </div>
            ))}
          </div>
        )}

        {/* Reward banner */}
        {result?.passed && result.reward_text && (
          <div className="reward-banner">{result.reward_text}</div>
        )}
      </div>
    </div>
  );
}
