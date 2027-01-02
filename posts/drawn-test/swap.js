/* Everything that's meant to be replaced by David's own drawings and colors. Nothing else has to change.
   Put the pictures in this folder and name them here. */
window.SWAP = {
  // The colors. Every drawing in the room is made from these and nothing else.
  colors: {
    ink: '#26282e',     // outlines
    paper: '#e4e3dc',   // whatever is left uncolored
    fog: '#a9b0b1',     // walls, metal
    slate: '#62798a',   // blanket, glass, clothes
    moss: '#a3a58d',    // floor mats
    wood: '#80705f',    // furniture
    rust: '#a84e3f',    // the few red things
    lamp: '#dcb95c'     // light
  },
  // Each thing is two drawings of the same thing, as PNGs with nothing behind them. They take turns, which makes the lines wiggle.
  // One drawing works too. Example: lamp: ['lamp-1.png', 'lamp-2.png']
  // Names: person, personBack, window, hole, lamp, bag, can, chair, glass, curtain, cup, mug, comics, radio, shoes
  drawings: {},
  // Pages of texture, photographed or scanned: floor, wall, cloth, wood, paper. They darken the color under them. paper covers the whole screen.
  textures: {},
  wiggle: 2.6,          // how many times a second the two drawings change places. 0 is still.
  grain: 1              // how strong the paper is. 0 is none.
};
