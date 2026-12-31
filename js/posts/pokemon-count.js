/* Visits, counted by GoatCounter like the rest of the site: no cookies, nothing about who someone is.
   Only the page's path is sent. Save links are never part of it, because whoever has one can change that save. */
window.goatcounter = { path: () => location.pathname, allow_frame: true };   // the pages are shown inside play.html
// A few things people do, counted by name alone: PokemonCount('game finished'). One that happens before GoatCounter has loaded waits for it.
const PokemonCount = what => {
  const send = () => { try { window.goatcounter.count?.({ path: 'pokemon-' + what.replace(/ /g, '-'), title: 'Pokemon: ' + what, event: true }); } catch { /* never in the way of the page */ } };
  if (window.goatcounter.count || document.readyState === 'complete') send(); else addEventListener('load', send, { once: true });
};
