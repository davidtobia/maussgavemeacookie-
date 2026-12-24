// All the words. Until a moment is written, its box opens blank with its number from the writing list.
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
//                   takeBall (the ball on the shelf), throwBall (at the dog)
// In her hand, at the fridge: takeCarrots, takeMilk, takeGun, takeChinese, takeChicken (thought only)
// On the radio's display:     stationBallet, stationTrap, stationDubstep, stationOrchestra, stationCountry (thought only)
// On their own:     start (when the game opens), tv0 to tv3 (after each channel appears), dogCaught, midnight (getting into bed),
//                   crash (her, seeing him on the floor), santa (him), takeOff (before the sleigh), herPresents, notAll, welcomeNorth
window.WORDS = {
  // The writing list, in order. A blank box shows its number
  list: ['start', 'sleep', 'tv', 'tv0', 'tv1', 'tv2', 'tv3', 'water', 'takeCookies', 'putCookies', 'takeCarrots', 'putCarrots', 'lamp', 'window', 'nutcracker', 'dog', 'clock', 'calendar', 'radio', 'takeBall', 'throwBall', 'dogCaught', 'midnight', 'crash', 'santa', 'takeOff', 'herPresents', 'welcomeNorth',
    'takeMilk', 'takeGun', 'takeChinese', 'takeChicken', 'stationBallet', 'stationTrap', 'stationDubstep', 'stationOrchestra', 'stationCountry'],
  // Santa, once her presents are dealt with
  notAll: [{ thought: "that's not all" }],

  // The opening. The mouse yells one of these at each wreath, in order
  yells: ['wah wah woh!', 'ho ho ho!', 'holly my jolly!', 'knicks in 5!', 'i already have liberty, so give me death!'],
  mouse: 'sayanara, kawabunga, and to all a good night!',
  poem: ['Twas the night before christmas when all through New York', 'not a creature was stirring, not even a transplant']
};
