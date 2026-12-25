// Only on the public page: tells GoatCounter when somebody reaches a chapter, once per visit and nothing else about them.
// They show up in the dashboard as miracle-01-apartment to miracle-12-the-end. Test links (?go=) are not counted
(() => {
if (new URLSearchParams(location.search).has('go')) return;
const CHAPTERS = [['apartment', 'In the apartment'], ['bed', 'In bed with her phone'], ['santa', 'Santa crashes in'], ['route', 'On the sleigh'], ['delivery', 'First present delivered'], ['score', 'Final score'], ['presents', 'Her own presents'], ['northpole', 'North Pole'], ['battle', 'Final battle'], ['town', 'The town'], ['party', 'Dance party'], ['the-end', 'The end']];
const seen = q => { const o = document.querySelector(q); return !!o && o.checkVisibility(); }, where = () => { const s = GAME.stage, F = GAME.finale && GAME.finale.F;
  if (OPENING.active || seen('#again')) return ''; if (seen('#big')) return 'the-end'; if (document.querySelector('#mini .bt')) return 'battle'; if (!s) return !F ? 'apartment' : F.fire ? 'santa' : 'bed';
  return s.party ? 'party' : s.town ? 'town' : s.pole ? 'northpole' : s.bag ? 'presents' : s.total !== undefined ? 'score' : Object.keys(SLEIGH.STORY.done || {}).length ? 'delivery' : s.pins ? 'route' : ''; };
let last = -1; const queue = [], send = () => { const g = window.goatcounter; if (g && g.count) for (const i of queue.splice(0)) g.count({ path: `miracle-${String(i + 1).padStart(2, '0')}-${CHAPTERS[i][0]}`, title: `Christmas Eve Miracle ${i + 1}: ${CHAPTERS[i][1]}`, event: true }); };
setInterval(() => { const at = CHAPTERS.findIndex(c => c[0] === where()); if (at > last) { for (let i = last < 0 ? at : last + 1; i <= at; i++) queue.push(i); last = at; } send(); }, 1000); // whatever was skipped quickly counts as reached too
})();
