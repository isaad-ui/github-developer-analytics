// Works out a GitHub grade from public activity.
// Same formula as https://github.com/anuraghazra/github-readme-stats
// This is not an official GitHub score.

const GRADES = [
  [1, "S"], [12.5, "A+"], [25, "A"], [37.5, "A-"], [50, "B+"],
  [62.5, "B"], [75, "B-"], [87.5, "C+"], [100, "C"],
];

const exponential = (x) => 1 - 2 ** -x;
const logNormal = (x) => x / (1 + x);

// median: a typical amount. weight: how much it counts towards the grade.
const RULES = {
  stars:     { median: 50,  weight: 4, curve: logNormal },
  prs:       { median: 50,  weight: 3, curve: exponential },
  commits:   { median: 250, weight: 2, curve: exponential },
  issues:    { median: 25,  weight: 1, curve: exponential },
  reviews:   { median: 2,   weight: 1, curve: exponential },
  followers: { median: 10,  weight: 1, curve: logNormal },
};

// Returns the grade and a score from 0 to 100, where higher is better.
export function calculateGrade(activity) {
  let points = 0;
  let totalWeight = 0;
  for (const [name, { median, weight, curve }] of Object.entries(RULES)) {
    points += weight * curve(activity[name] / median);
    totalWeight += weight;
  }
  const score = (points / totalWeight) * 100;
  const grade = GRADES.find(([limit]) => 100 - score <= limit)[1];
  return { grade, score };
}
