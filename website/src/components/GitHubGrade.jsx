import { useEffect, useState } from "react";
import { getActivity, GitHubError } from "../api.js";
import { calculateGrade } from "../grade.js";

const RADIUS = 52;
const AROUND = 2 * Math.PI * RADIUS;

// Loads separately from the page, so a search limit never hides the other results.
export default function GitHubGrade({ user, repos, token }) {
  const [state, setState] = useState({ activity: null, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ activity: null, error: null });
    getActivity(user.login, token)
      .then((activity) => {
        if (!cancelled) setState({ activity, error: null });
      })
      .catch((err) => {
        const error = err instanceof GitHubError ? err.message : "Check your connection and try again.";
        if (!cancelled) setState({ activity: null, error });
      });
    return () => { cancelled = true; };
  }, [user.login, token]);

  return (
    <div className="section-block">
      <h3 className="section-title">GitHub Grade</h3>
      {state.error && <p className="grade-message">The grade could not be calculated. {state.error}</p>}
      {!state.error && !state.activity && <p className="grade-message">Calculating the grade…</p>}
      {state.activity && <Result activity={state.activity} user={user} repos={repos} />}
    </div>
  );
}

function Result({ activity, user, repos }) {
  const stars = repos.filter((r) => !r.fork).reduce((sum, r) => sum + r.stargazers_count, 0);
  const { grade, score } = calculateGrade({ ...activity, stars, followers: user.followers });
  const items = [
    ["Stars earned", stars],
    ["Commits (last year)", activity.commits],
    ["Pull requests", activity.prs],
    ["Issues", activity.issues],
    ["Reviews", activity.reviews],
    ["Followers", user.followers],
  ];

  return (
    <div className="grade-body">
      <div className="grade-ring" role="img" aria-label={`Grade ${grade}`}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="grade-track" cx="60" cy="60" r={RADIUS} />
          <circle className="grade-fill" cx="60" cy="60" r={RADIUS}
            strokeDasharray={`${(AROUND * score) / 100} ${AROUND}`} />
        </svg>
        <span className="grade-letter" aria-hidden="true">{grade}</span>
      </div>
      <div className="grade-details">
        <dl className="grade-list">
          {items.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value.toLocaleString("en-GB")}</dd>
            </div>
          ))}
        </dl>
        <details className="grade-help">
          <summary>How is this calculated?</summary>
          <p>
            Grades run from S (highest) to C (lowest). Stars count the most, then pull requests, then
            commits. Issues, reviews and followers count a little. Only public activity is included, and
            this is not an official GitHub score.
          </p>
        </details>
      </div>
    </div>
  );
}
