const SUS_BENCHMARK = 68;

const SUS_QUESTIONS = [
  { id: 'q1', polarity: 'positive', text: 'I think that I would like to use MediScan frequently.' },
  { id: 'q2', polarity: 'negative', text: 'I found MediScan unnecessarily complex.' },
  { id: 'q3', polarity: 'positive', text: 'I thought MediScan was easy to use.' },
  { id: 'q4', polarity: 'negative', text: 'I think that I would need the support of a technical person to be able to use MediScan.' },
  { id: 'q5', polarity: 'positive', text: 'I found the various functions in MediScan were well integrated.' },
  { id: 'q6', polarity: 'negative', text: 'I thought there was too much inconsistency in MediScan.' },
  { id: 'q7', polarity: 'positive', text: 'I would imagine that most people would learn to use MediScan very quickly.' },
  { id: 'q8', polarity: 'negative', text: 'I found MediScan very cumbersome to use.' },
  { id: 'q9', polarity: 'positive', text: 'I felt very confident using MediScan.' },
  { id: 'q10', polarity: 'negative', text: 'I needed to learn a lot of things before I could get going with MediScan.' }
];

function calculateSusScore(answers) {
  let sum = 0;
  for (let i = 1; i <= 10; i += 1) {
    const val = Number(answers[`q${i}`]);
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      throw new Error(`Invalid rating for q${i}: must be an integer between 1 and 5.`);
    }
    sum += i % 2 === 1 ? val - 1 : 5 - val;
  }
  return Number((sum * 2.5).toFixed(1));
}

function interpretSusScore(score) {
  if (score === null || score === undefined) {
    return {
      benchmark: SUS_BENCHMARK,
      grade: 'N/A',
      adjective: 'No submissions yet',
      acceptability: 'Pending evaluation',
      aboveBenchmark: null
    };
  }
  let grade = 'F';
  if (score >= 84.1) grade = 'A+';
  else if (score >= 80.8) grade = 'A';
  else if (score >= 78.9) grade = 'A-';
  else if (score >= 74.1) grade = 'B';
  else if (score >= 68) grade = 'C+';
  else if (score >= 62.7) grade = 'C';
  else if (score >= 51.7) grade = 'D';

  let adjective = 'Poor';
  if (score >= 85) adjective = 'Best Imaginable';
  else if (score >= 73) adjective = 'Excellent';
  else if (score >= 68) adjective = 'Good (Above Benchmark)';
  else if (score >= 51) adjective = 'OK / Marginal';

  const acceptability = score >= 70 ? 'Acceptable' : score >= 50 ? 'Marginal' : 'Not Acceptable';

  return {
    benchmark: SUS_BENCHMARK,
    grade,
    adjective,
    acceptability,
    aboveBenchmark: score >= SUS_BENCHMARK,
    deltaFromBenchmark: Number((score - SUS_BENCHMARK).toFixed(1))
  };
}

module.exports = {
  SUS_BENCHMARK,
  SUS_QUESTIONS,
  calculateSusScore,
  interpretSusScore
};
