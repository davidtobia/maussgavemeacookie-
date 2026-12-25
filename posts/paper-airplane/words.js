// All the words. A moment that has none here simply passes: no box, no thought.
//
// WORDS.moment = [ node, node, ... ]   used in order, one per visit; the last one repeats
// node   = { thought: '', choices: [ choice, ... ] }
// choice = { say: '', does: true, then: '' }
//   does: true  she goes through with the action        does: false  she doesn't
//   song: 'trap'   switches the music: ballet, trap, dubstep, orchestra or country
//   then: what appears afterwards. Either text, or another node with its own choices.
//
// Before an action: water, takeCookies, putCookies, takeCarrots, putCarrots,
//                   lamp, window, dog, clock, calendar, radio and stockings (thought only)
//                   takeBall (the ball on the shelf), throwBall (at the dog)
// In her hand, at the fridge: takeCarrots, takeMilk, takeGun, takeChinese, takeChicken, takeEggs, takeCheese (thought only)
// On the radio's display:     stationBallet, stationTrap, stationDubstep, stationOrchestra, stationCountry (thought only)
// Little things she can tap:   tree, teddy, pic, pack, boots, rad, mug, sock, hero (thought only)
// Thoughts that come by themselves: optional, below
// On their own:     start (her thoughts right after the poem, one after the other), tv0 to tv3 (one channel each, instead of tv), tv4 (the Christmas movie), dogCaught, pray (on her knees),
//                   nutCracked, nutShattered, midnightSnack (after the last bite), midnight (getting into bed), phone (picking up her phone in bed),
//                   cantSleep (once the battery dies), crash (her, seeing him on the floor), santa (him, once he has come round), takeOff (before the sleigh), herPresents, notAll, welcomeNorth,
//                   morning (she wakes up on Christmas day), prize (Santa), lastWords (the very end)
// Messages on her phone:     contacts, below. textHo2 is still to be written, one piece of text for each message: textHo2: ['...', '...']
// Optional:         elfAsk, elfWork, elfJoy (the elf she meets when she skips a scene). Nothing shows until they are written
window.WORDS = {
  // Right after the poem, one after the other. The clock starts at 10:00 PM, so midnight is 2 hours away
  start: ['weird, what crackhead is throwing things through the window now?', 'I can’t get distracted. I have 2 hours to get all my chores done and get to sleep before Santa comes. He won’t come if I’m awake :/'],
  // Thoughts that come by themselves in the apartment, once each, when everything listed for them is true:
  //   after: 60            that many minutes have passed on the clock, which starts at 10:00 PM
  //   still: 7             she has stood still for that many seconds
  //   unless: 'journal'    she hasn't done this yet: journal (reading it), music, santa, stockings, eat, pray or movie. A list means none of them
  //   done: 'music'        she has done this. A list means all of them
  //   tried: 'fridge'      she has used this, or tapped it: any action above, or tree, teddy, pic, pack, boots, rad, hero
  //   times: 3             ... that many times
  // One without a thought never appears
  optional: [
    { key: 'hintJournal', after: 60, unless: 'journal', thought: 'I keep getting distracted. I think my journal has my to do list' },
    { key: 'hintMusic', still: 7, unless: 'music' }, { key: 'hintSanta', still: 7, unless: 'santa' }, { key: 'hintStockings', still: 7, unless: 'stockings' },
    { key: 'hintEat', still: 7, unless: 'eat' }, { key: 'hintPray', still: 7, unless: 'pray' }, { key: 'hintMovie', still: 7, unless: 'movie' }],
  // The journal on the table. The first line is the heading, and each line after it is crossed off once she has done it
  journal: ['checklist before Santa comes:', 'Put on Christmas music', 'Leave out a snack for Santa and his friends', 'Hang stockings', 'Make a midnight snack', 'Pray', 'Put on a Christmas movie', 'Start some shit'],
  // The three videos on her phone, in the pieces they appear in. Joined together, each one is the whole line
  videos: [['come with me to', 'the cutest viral', 'saltine shop'],
    ['every day I create a year', 'by treating each five seconds as a day.', 'You can get through time and space', 'by being in the cloud', 'and then maxxing microdosing macros'],
    ['Do you guys think', 'that life is just a mechanical process', 'in which consciousness arises', 'as a biproduct?',
      'maybe you think this', 'maybe you don’t', 'but no matter what', 'please like and subscribe to my channel', 'and sign up for my service', 'to cleanse your sins', 'for just $100 per day',
      'it is the best money you will ever spend', 'I do not believe in money', 'but please give me yours', 'thank you and namaste']],
  // Her messages. The first one comes in once she has watched all three videos. haha: the ones she can laugh at, counted from 0. reply: what she answered, and after which one. Otherwise she never replies
  contacts: [{ name: 'Manager Bitch', texts: ['are you coming in?', 'Can you cover a shift today?', 'Where are you', 'come meet us for drinks'], haha: [0, 2],
      answers: ['ignore', 'die loser', 'i hope you drown in a pot of pasta water'] }, // what she can pick from. The first one sends nothing
    { name: 'Stupid Ho', texts: ['let’s go to the bar', '11pm', 'everyone drunk', 'are you coming'] },
    { name: 'Stupid Ho 2', from: 'textHo2' },
    { name: 'Braindead Dumbass', texts: ['how can I make money without a job', 'can you send me your dentist?', 'Where can I get a sandwich?', 'Do you know any French people?'] },
    { name: 'How Does Idiot Even Have A Phone', texts: ['festival?', 'Let’s invent a drug', 'I need matches'], reply: { after: 1, text: 'oki' } }],
  // The clock by the bed. X is the time that is left, such as 1 hour and 52 minutes
  clock: ['only X left before midnight!'],
  // The TV, whatever is on
  tv: ['stim stim stim stim'],
  // With the candle in her hand, when she tries to do something with her hands
  hands: ['i should put this down'],
  // Trying to go to bed before her list is done
  tooEarly: ['it\'s still too early! I have more to do!'],
  // The nutcracker. nutHello: as the game with the nuts opens. nutThanks: once she has put him back together, with a big smile after the first line. nutChoice: what she can say to that
  nutHello: ['I exist to destroy!'],
  nutThanks: ['thank you! I don\'t actually like crushing these nuts. My love is in the theater', 'I just want to dance :('],
  nutChoice: ['keep crushing nuts', 'set him free'],
  // If he keeps crushing: after three in a row without breaking, and then on his way out of the window
  nutPurpose: ['thank you for challenging me. I was being soft because I was raised by eight mothers in a polycule in Boise. Thank you Santa Clause for the gift of purpose.'],
  nutAway: ['Curtis I\'m coming! We will keep this city safe!'],
  // Once the fire is out: the reindeer, the dog, and what she can do about it. The three answers are snacks, milk and yelling, in that order
  deerSays: ['Santa\'s not himself!'],
  dogOnSanta: ['yeah, he\'s wasted lol'],
  santaChoice: ['get santa snacks', 'throw milk on santa', 'yell at him'],
  // Then Santa says this whatever she did. The three replies are the lyric, waiting and telling him off. The lyric gets santaPain and then santaWheel. The other two both get santaSpin
  santaEver: ['do you ever feel....'],
  feelReplies: ['I hurt myself today to see if I still feel', 'wait for him to finish', 'shut the fuck up santa'],
  santaPain: ['You focused on the pain.....', 'the only things that\'s real'],
  santaWheel: ['but really no', 'I\'m just drunk behind the wheel of possibility,', 'wherever it may roam.', 'Do you want to give it a spin?', 'See how it can somehow factor in?'],
  santaSpin: ['drunk behind the wheel of possibility?', 'wherever it may roam?', 'Do you want to give it a spin?', 'See how it can somehow factor in?'],
  // The card before she picks the cities: the job, the two icons, and the dragging
  howTo: ['To save Christmas, help Santa deliver gifts across the world.', 'For each city, choose if they deserve presents or coal (coal is shorter, but does not save Christmas)', 'Choose the city order by dragging.'],
  // The final score, from the fewest points to the most. tally.js says how many points each one takes
  endings: ['Christmas not quite saved', 'The Grinch wins', 'Christmas Saved, but There\'s a Big Naughty List', 'Christmas Saved!', 'Best Christmas Ever', 'He is Risen, all your dreams have come true'],
  // The tags on the presents the dog finds in the bag
  bagTag: ['New York', 'For: You'],
  // Then the reindeer looks back at her
  peekDeer: ["it's only Christmas Eve, but if you want to take a peek I won't tell anyone"],
  // The warning sign, and the two buttons on it. The first one waits
  warning: 'SPOILERS AHEAD - PLAY FOR THE CHANCE TO REVEAL YOUR PRESENTS, OR CHOOSE PATIENCE',
  warningPicks: ['PATIENCE', 'I WANT TO KNOW'],
  // The reindeer, once the dog has thrown him every present
  deerCalls: ['get in guys! we need to save christmas!'],
  // What she taps to get up from praying
  amen: ['done praying, I hope He listens'],
  // The note tied to the gun when it comes back through the window
  returned: 'we already have this, throw us some chicken',
  // What the people below yell when any other food lands on them
  streetThanks: 'thank you!',
  // The note that comes back for the carrots
  healed: 'thank you for that miracle drug. I was blind and now I see. I used to need to smoke crack to see but now I am healed. Take my pipe as a token of my gratitude',
  // The dog, whenever she talks to him. It depends on the station that is on. With the ballet, which is on from the start, it also depends on whether he has had anything to eat
  dogSays: {
    hungry: 'I’m hungry and this music is for babies',
    ballet: 'this music is for babies',
    trap: 'i used to think it went biggie, nas, slick rick but this South London Nigerian Ismael made me realize it goes baha men, Tupac, lil Wayne',
    dubstep: 'slabah slabah slabah WAAAAAMP WAMMP A WAMMMMMM',
    orchestra: 'for Christmas I just want thumbs and then I’ll enslave you all and you’ll all be better off',
    country: 'heee yiiii hippie yay Texas isn’t the South it’s Texas get me a beer, bbq, and my gun so we can show these hootin tootin yanks a silent night that will stay silent for them sinners' },
  // The dog, up on his hind legs, once the carrots are out the window
  carrots: 'give me real food not reindeer shit',

  // Santa turns around with his bourbon, once her presents are dealt with. His eyes glow red on the line with "evil" in it, and after the last one they zoom off to the North Pole
  thatGirl: ['ohhhhh.... you found some presents', "that means.... you're THAT girl!", 'I was on my way to find you when we got ourselves into a little trouble....', 'but you found my note! I am very good at paper airplanes I entrusted my best friend to get that to you', "thank you for saving christmas for me, but we're not quite done yet", "there's still evil.....", "let's first get you the gifts you deserve before our final stand!"],
  // The wooden penguin at the North Pole. The last one is shown above the two shops
  welcomeNorth: ['our savior! come come! We have great shops for you!', "Do you want to start with something shiny or something adventurous??? You can't go wrong you can't!"],
  // Mrs. Claus, as she comes into the jewelry workshop
  jewelryWelcome: ["hello beautiful! welcome to the north pole. My husband is a stupid miserable drunk but what is great is then out of guilt he let's me make any jewlery i want! There are no nos in this shop"],
  // When her design is done: the one with the magnifying glass, then (only if she has not been to the travel shop yet) on the way out
  jewelryGasp: [{ thought: "its the most beautiful thing I've ever seen! you must have it! you must!" }],
  jewelryNext: [{ thought: 'ok we will get right on this! go see our..... friend (?) Ezebekenezer next door in the travel shop! Go quick go quick!' }],
  // The travel shop, after he has thrown the bell out the window: whatever she does, then if she picks "shoot him"
  travelHelp: ['for help, ring the bell'],
  travelSarajevo: ["Sarajevo is the first city I died in and the only woman I've ever loved.", 'I used to think that we are here as beautiful mistakes of an abandoned god.', 'Then I met Sarajevo.'],

  // Outside again, before the last battle: the wooden penguin, the two things she can pick, what he says then, and the nutcracker
  war: {
    ask: 'I have some bad news and some bad news which do you want first',
    picks: ['bad news', 'bad news'],
    tracked: ["Ok so we were tracked. Santa IS drunk but he's always drunk.", 'The problem is we were sabotaged!'],
    nut: ['Yes I love the arts, but I was born for war.', 'And we are at war', 'just earlier tonight....'],
    hours: '6 hours earlier...', // on black, as the bar appears
    // After the flashback: the nutcracker, the penguin, and the Rabbi once he has crashed into the snow
    armed: ["The Renegade Rabbi tried to destroy Christmas, but we won't let him!"],
    warned: ['He put a tracker on the sleigh. So now our worst nightmare is here!'],
    rabbi: ['You have all always wanted a Silent Night!', 'So now you can have it!']
  },

  // The end: the little girl in the town, what she can answer, and the big words over the dance party
  town: {
    thanks: ['thank you miss for saving christmas.', "we do things a certain way around here, but we'll leave it up to you."],
    ask: 'Do you want to choose mercy or revenge?',
    picks: ['mercy', 'revenge'],
    revenge: ['yes! yes! revenge'],
    mercy: ['oh?'],
    sure: 'are you sure???',
    surePicks: ['yes', 'no'],
    big: ['MERRY CHRISTMAS 2026', 'THE BEST CHRISTMAS YET']
  },

  // The opening. The mouse yells one of these at each wreath, in order
  yells: ['wah wah woh!', 'ho ho ho!', 'holly my jolly!', 'knicks in 5!', 'i already have liberty, so give me death!'],
  mouse: 'sayanara, kawabunga, and to all a good night!',
  poem: ['Twas the night before christmas when all through New York', 'not a creature was stirring, not even a transplant']
};
