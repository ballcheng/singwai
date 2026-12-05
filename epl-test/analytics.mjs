export const outcomes = ['主勝', '和波', '客勝'];
export const score = pick => `${pick.home}–${pick.away}`;
export const percent = (count, total) => total ? Number((100 * count / total).toFixed(1)) : 0;
export const outcome = pick => Math.sign(pick.away - pick.home) + 1;
export const outcomeCounts = picks => {
  const counts = [0, 0, 0];
  for (const pick of picks) counts[outcome(pick)]++;
  return counts;
};

export function summarizeMatch(match) {
  const picks = match.predictions.filter(Boolean);
  const scores = new Map();
  for (const pick of picks) {
    const key = score(pick);
    scores.set(key, (scores.get(key) ?? 0) + 1);
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1]);
  return {
    picks, scores, distribution: outcomeCounts(picks),
    popular: ranked.filter(([, count]) => count === ranked[0][1]),
    maxHome: Math.max(4, ...picks.map(pick => pick.home)),
    maxAway: Math.max(4, ...picks.map(pick => pick.away)),
  };
}

export function summarizeWeek(data) {
  const matches = data.matches.map(summarizeMatch);
  const submitted = matches.reduce((sum, match) => sum + match.picks.length, 0);
  const possible = data.players.length * matches.length;
  const complete = data.players.filter((_, index) =>
    data.matches.every(match => Boolean(match.predictions[index]))).length;
  return { matches, submitted, possible, complete, completion: percent(submitted, possible) };
}

export function weeklyNotes(data, week) {
  const entries = data.matches.flatMap(match => match.predictions.flatMap((pick, index) =>
    pick ? [{ pick, player: data.players[index], match }] : []));
  if (!entries.length) return { awards: [], commentary: '仲未收到心水，交咗就有嘢傾！' };
  const goals = ({ pick }) => pick.home + pick.away;
  const maxGoals = Math.max(...entries.map(goals));
  const minGoals = Math.min(...entries.map(goals));
  const describe = ({ pick, player, match }) => `${player}（${match.home}對${match.away} ${score(pick)}）`;
  const crowd = Math.max(...week.matches.flatMap(match => [...match.scores.values()]));
  const shared = week.matches.flatMap((match, index) => match.popular
    .filter(([, count]) => count === crowd)
    .map(([value]) => `${data.matches[index].home}對${data.matches[index].away} ${value}`));
  const submissionNote = week.submitted === week.possible ? '齊晒腳' : '未交嘅球友記得追';
  return {
    awards: [
      ['入球煙花獎', entries.filter(entry => goals(entry) === maxGoals).map(describe).join('、') + '。預定咗最長嘅精華片段！'],
      ['慳電睇波獎', entries.filter(entry => goals(entry) === minGoals).map(describe).join('、') + '。個記分牌可以抖吓。'],
    ],
    commentary: `今輪最齊心嘅心水係${shared.join('、')}，各有 ${crowd} 票。交咗 ${week.submitted} 份預測，${submissionNote}！`,
  };
}
