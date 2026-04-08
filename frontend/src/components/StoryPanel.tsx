import { useState } from "react";
import type { Challenge } from "../api/client";

interface StoryPanelProps {
  challenge: Challenge;
}

export default function StoryPanel({ challenge }: StoryPanelProps) {
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  return (
    <div className="story-panel">
      <h2>{challenge.title}</h2>
      <p className="story-text">{challenge.story}</p>

      <div className="objective">
        <div className="objective-label">Mission Objective</div>
        <div>{challenge.objective}</div>
      </div>

      <div className="hints-section">
        <button className="hints-toggle" onClick={() => setShowHints(!showHints)}>
          {showHints ? "Hide hints" : `Show hints (${challenge.hints.length})`}
        </button>
        {showHints && (
          <ul className="hints-list">
            {challenge.hints.map((hint, i) => (
              <li key={i}>{hint}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="solution-section">
        <button
          className="solution-toggle"
          onClick={() => setShowSolution(!showSolution)}
        >
          {showSolution ? "Hide solution" : "Reveal solution"}
        </button>
        {showSolution && (
          <pre className="solution-code">{challenge.solution}</pre>
        )}
      </div>
    </div>
  );
}
