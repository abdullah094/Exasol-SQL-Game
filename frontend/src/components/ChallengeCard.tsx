import { useNavigate } from "react-router-dom";
import type { ChallengeSummary } from "../api/client";
import { useAppStore } from "../stores/useAppStore";

interface ChallengeCardProps {
  challenge: ChallengeSummary;
}

export default function ChallengeCard({ challenge }: ChallengeCardProps) {
  const navigate = useNavigate();
  const isCompleted = useAppStore((s) => s.isCompleted(challenge.id));

  return (
    <div
      className={`card challenge-card ${isCompleted ? "completed" : ""}`}
      onClick={() => navigate(`/challenge/${challenge.id}`)}
    >
      <div className="challenge-card-order">
        Mission {challenge.order}
      </div>
      <h3>{challenge.title}</h3>
      <p>{challenge.story_teaser}</p>
    </div>
  );
}
