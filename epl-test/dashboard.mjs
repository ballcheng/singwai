import { outcomes, outcomeCounts, score, percent, summarizeWeek, weeklyNotes } from './analytics.mjs';

const byId = id => document.getElementById(id);
const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const matchName = match => `${match.home} 對 ${match.away}`;
const codes = match => `${match.homeCode} / ${match.awayCode}`;
const scoreMarkup = pick => pick
  ? `${score(pick)}${pick.markers ? ` <code>${escape(pick.markers)}</code>` : ''}`
  : '未交';

function initialize(data) {
  const week = summarizeWeek(data);
  const notes = weeklyNotes(data, week);
  const tabList = byId('match-options');
  const player = byId('player');
  let selected = 0;

  byId('week').textContent = `GAMEWEEK ${data.gameweek} · 第 ${data.gameweek} 輪`;
  byId('completion').textContent = `${week.completion}%`;
  byId('progress').max = week.possible || 1;
  byId('progress').value = week.submitted;
  byId('submitted').textContent = `${week.submitted} / ${week.possible}`;
  byId('match-count').textContent = week.matches.length;
  byId('player-count').textContent = `${week.complete} / ${data.players.length}`;

  tabList.innerHTML = data.matches.map((match, index) => `
    <button type="button" class="match-tab" role="tab" id="match-${index}" aria-controls="match-panel">
      <small>${escape(codes(match))}</small><strong>${escape(matchName(match))}</strong>
    </button>`).join('');
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  player.replaceChildren(...data.players.map((name, index) => new Option(name, index)));
  byId('matrix').innerHTML = `<table class="matrix">
    <caption>今輪所有球友嘅心水</caption>
    <thead><tr><th scope="col">球友</th>${data.matches.map((match, index) =>
      `<th scope="col" data-match="${index}">${escape(codes(match))}</th>`).join('')}</tr></thead>
    <tbody>${data.players.map((name, index) => `<tr><th scope="row">${escape(name)}</th>
      ${data.matches.map(match => `<td>${scoreMarkup(match.predictions[index])}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;

  function renderMatch(index) {
    selected = index;
    tabs.forEach((tab, position) => {
      tab.setAttribute('aria-selected', String(position === selected));
      tab.tabIndex = position === selected ? 0 : -1;
    });
    byId('match-panel').setAttribute('aria-labelledby', tabs[index].id);
    byId('matrix').querySelectorAll('[data-match]').forEach(th =>
      th.classList.toggle('active', Number(th.dataset.match) === index));

    const match = week.matches[index];
    const total = match.picks.length;
    byId('match-name').textContent = matchName(data.matches[index]);
    byId('match-count-label').textContent = `已交 ${total} / ${data.players.length} 份 · 百分比按已交計`;
    byId('distribution').innerHTML = match.distribution.map((count, position) => {
      const share = percent(count, total);
      return `<div class="result"><div class="result-label"><span>${outcomes[position]}</span>
        <span><small>${count} 票</small><strong>${total ? `${share}%` : '—'}</strong></span></div>
        <div class="track" aria-hidden="true"><span style="--share:${share}%"></span></div></div>`;
    }).join('');
    byId('popular').innerHTML = match.popular.length
      ? match.popular.map(([value, count]) => `<span class="score-chip">${value}<small>${count} 票</small></span>`).join('')
      : '暫時未有預測';

    const away = Array.from({ length: match.maxAway + 1 }, (_, goals) => goals);
    const home = Array.from({ length: match.maxHome + 1 }, (_, goals) => goals);
    const peak = match.popular[0]?.[1] ?? 1;
    byId('heatmap').innerHTML = `<table class="heatmap">
      <caption>橫向：客隊入球 · 直向：主隊入球 · 格內係票數，越光越多票</caption>
      <thead><tr><th scope="col">主╲客</th>${away.map(goals => `<th scope="col">${goals}</th>`).join('')}</tr></thead>
      <tbody>${home.map(h => `<tr><th scope="row">${h}</th>${away.map(a => {
        const count = match.scores.get(score({ home: h, away: a })) ?? 0;
        return `<td data-votes="${count}" style="--heat:${.45 + .55 * count / peak}">${count}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function renderPlayer() {
    const index = Number(player.value);
    const predictions = data.matches.map(match => match.predictions[index]);
    const picks = predictions.filter(Boolean);
    const counts = outcomeCounts(picks);
    const average = picks.length ? (picks.reduce((sum, pick) => sum + pick.home + pick.away, 0) / picks.length).toFixed(1) : '—';

    [...byId('matrix').querySelectorAll('tbody tr')].forEach((row, position) =>
      row.classList.toggle('selected', position === index));
    byId('player-detail').innerHTML = `<p class="player-stats">已交 ${picks.length} / ${predictions.length} 場 · 場均估 ${average} 球</p>
      <p class="player-stats">${counts.map((count, position) => `${outcomes[position]} ${count} 場`).join(' · ')}</p>
      <ul class="player-picks">${data.matches.map((match, position) => {
        const pick = predictions[position];
        const votes = pick && week.matches[position].scores.get(score(pick));
        return `<li>${escape(matchName(match))}　<strong>${scoreMarkup(pick)}</strong>
          ${pick ? `<small>${votes} 人估同一個比分（包括自己）</small>` : ''}</li>`;
      }).join('')}</ul>`;
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => renderMatch(index)));
  tabList.addEventListener('keydown', event => {
    const targets = {
      ArrowLeft: (selected - 1 + tabs.length) % tabs.length,
      ArrowRight: (selected + 1) % tabs.length,
      Home: 0, End: tabs.length - 1,
    };
    const next = targets[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    renderMatch(next);
    tabs[next].focus();
  });
  player.addEventListener('change', renderPlayer);
  renderMatch(0);
  renderPlayer();

  byId('awards').innerHTML = notes.awards.map(([title, detail]) =>
    `<li><strong>${escape(title)}</strong>${escape(detail)}</li>`).join('');
  byId('commentary').textContent = notes.commentary;
  const summary = [
    `⚽ 聲威足球會｜估波王第 ${data.gameweek} 輪（虛構示範）`,
    `預測完成率 ${week.completion}%（${week.submitted}/${week.possible} 份）`,
    '',
    ...data.matches.map((match, index) => {
      const stats = week.matches[index];
      const distribution = stats.distribution.map((count, position) => `${outcomes[position]} ${count} 票`).join('｜');
      const popular = stats.popular.map(([value, count]) => `${value}（${count} 票）`).join('、') || '暫未有';
      return `${matchName(match)}\n${distribution}\n熱門比分：${popular}`;
    }),
    '',
    ...notes.awards.map(([title, detail]) => `${title}：${detail}`),
    `C傅講波：${notes.commentary}`,
  ].join('\n');

  byId('copy').addEventListener('click', async () => {
    const status = byId('copy-status');
    const manual = byId('manual-copy');
    try {
      await navigator.clipboard.writeText(summary);
      manual.hidden = true;
      status.textContent = '已複製，開 Signal 貼上就得。';
    } catch {
      manual.value = summary;
      manual.hidden = false;
      manual.focus();
      manual.select();
      status.textContent = '自動複製用唔到，請手動複製下面嘅週報。';
    }
  });
}

try {
  const response = await fetch('./demo.json');
  if (!response.ok) throw new Error(`Demo data: HTTP ${response.status}`);
  initialize(await response.json());
} catch (error) {
  const notice = document.createElement('p');
  notice.className = 'panel';
  notice.setAttribute('role', 'alert');
  notice.textContent = '暫時載入唔到示範數據，請重新整理再試。';
  document.querySelector('.hero').after(notice);
  console.error(error);
}
