import { useEffect, useState } from "react";
import { useAppStore } from "../stores/useAppStore";
import { listChallenges, type ChallengeSummary } from "../api/client";
import ChallengeCard from "../components/ChallengeCard";

const LEVEL_ORDER = ["easy", "medium", "hard"] as const;
const LEVEL_LABELS: Record<string, string> = {
  easy: "Basic Navigation",
  medium: "Deep Space Operations",
  hard: "Commander Level",
};

export default function DashboardPage() {
  const [challenges, setChallenges] = useState<ChallengeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const isLevelUnlocked = useAppStore((s) => s.isLevelUnlocked);
  const completedChallenges = useAppStore((s) => s.completedChallenges);

  useEffect(() => {
    listChallenges()
      .then(setChallenges)
      .finally(() => setLoading(false));
  }, []);

  const grouped = LEVEL_ORDER.map((level) => ({
    level,
    label: LEVEL_LABELS[level],
    unlocked: isLevelUnlocked(level),
    items: challenges
      .filter((c) => c.difficulty === level)
      .sort((a, b) => a.order - b.order),
  }));

  const totalCompleted = completedChallenges.length;

  if (loading) {
    return (
      <div className="dashboard">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "40px 0" }}>
          <span className="spinner" /> Loading missions...
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>Mission Control</h1>
      <p className="subtitle">
        {totalCompleted} of {challenges.length} missions completed. Select a
        mission to begin.
      </p>

      {grouped.map(({ level, label, unlocked, items }) => (
        <div
          key={level}
          className={`level-section ${!unlocked ? "level-locked" : ""}`}
        >
          <div className="level-header">
            <h2>{label}</h2>
            <span className={`level-badge ${level}`}>{level}</span>
          </div>
          <div className="challenges-grid">
            {items.map((c) => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
