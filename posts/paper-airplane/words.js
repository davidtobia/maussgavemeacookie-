// The words for chapter 1. Until a moment is written, its box opens blank with a tick and a cross.
//
// WORDS.moment = [ node, node, ... ]   used in order, one per visit; the last one repeats
// node   = { thought: '', choices: [ choice, ... ] }
// choice = { say: '', does: true, then: '' }
//   does: true  she goes through with the action        does: false  she doesn't
//   song: 'trap'   switches the music: ballet, trap, dubstep, orchestra or country
//   then: what appears afterwards. Either text, or another node with its own choices.
//
// Before an action: sleep, tv, water, takeCookies, putCookies, takeCarrots, putCarrots,
//                   lamp, window, nutcracker, dog, clock, calendar, radio (thought only)
// On their own:     start (when the game opens), tv0 to tv3 (after each channel appears)
window.WORDS = {
  // The opening. The mouse yells one of these at each wreath, in order
  yells: ['wah wah woh!', 'ho ho ho!', 'holly my jolly!', 'knicks in 5!', 'i already have liberty, so give me death!'],
  mouse: 'sayanara, kawabunga, and to all a good night!',
  poem: ['Twas the night before christmas when all through New York', 'not a creature was stirring, not even a transplant']
};
