# 估波王 · 英超預測分析中心

This static prototype uses fictional fixtures and anonymous picks in `demo.json`.
Predictions are ordered by the player list in every fixture. A missing pick is
`null`. A submitted pick contains non-negative integer `home` and `away`
scores and may carry a literal `markers` string. Markers appear as supplied and
play no part in calculations.

Serve the repository root over HTTP, for example with
`python3 -m http.server 3000`, and open `/epl-test/`. GitHub Pages serves the
prototype under `/singwai/epl-test/` once the branch is merged and deployed.
The report section is reserved for future integration.

## Test results

Headless Chromium passed desktop (1440 px), iPad portrait and landscape, and
iPhone (390 px and 320 px) layout and interaction checks. The iOS sizes were
emulated in Chromium.

| Check | Expected demo result |
| --- | --- |
| Gameweek completion | 23/24 picks (95.8%), 7/8 players complete |
| Arsenal vs Chelsea | 5/2/1 home/draw/away, 2–1 heatmap cell and top score have 3 votes |
| Liverpool vs Newcastle | 5/2/1, 2–0 heatmap cell and top score have 3 votes |
| Spurs vs Brighton | 1/3/3 across 7 submissions, 1–2 heatmap cell and top score have 3 votes |
| Player matrix and selector | Eight players, both markers preserved, player H has 2/3 picks and 3.0 expected goals per submitted pick |
| Interaction and links | Three match tabs and arrow-key cycling, report anchor, club homepage, clipboard and manual fallback |

Percentages are rounded individually to one decimal place. Heatmap cells add
up to the corresponding number of submitted picks.

## iPad Safari

1. Open [the GitHub Pages prototype](https://ballcheng.github.io/singwai/epl-test/)
   after the Pages deployment completes. Check both portrait and landscape.
2. Confirm 23/24 and 95.8% in the overview. Tap each of the three tabs and
   confirm the chart, heatmap and popular score update. The third match has
   seven submitted predictions.
3. In 球友比較, select 球友 H. Confirm 2/3 picks, 3.0 goals per prediction,
   and 未交 for Spurs vs Brighton. Check that the matrix displays `$` and `@`.
4. Tap 複製週報畀 Signal. Paste into an unsent Signal draft and look for
   95.8%, all three fixtures, and C傅講波. If clipboard access is unavailable,
   use the selectable summary the page displays.
5. Tap 文字報告 in the section navigation and then 返回球會首頁 to verify both links.
