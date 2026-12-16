// The six Twin Windows scenes and every difference hidden in them.
// A difference is a circle in 600x600 scene space: clicking inside it (in
// either picture) counts as finding it. The painters in paint.js read the
// same ids through alt(id), so the picture that changes and the circle that
// accepts the click can never drift apart. Pure data: Node can import this
// file for the self-test without a browser.

export const SCENES = [
  {
    id: 'bookshop',
    name: 'Rain on Maple Lane',
    place: 'The bookshop at closing time',
    difficulty: 'Warm-up',
    par: 95,
    accent: '#ffb35c',
    diffs: [
      { id: 'shop-number', x: 196, y: 150, r: 40, label: 'the shop number changed' },
      { id: 'awning', x: 392, y: 216, r: 52, label: 'the awning stripes turned teal' },
      { id: 'clock', x: 508, y: 128, r: 42, label: 'the clock hands moved' },
      { id: 'umbrella', x: 118, y: 386, r: 48, label: 'the umbrella changed colour' },
      { id: 'cat', x: 470, y: 452, r: 44, label: 'the cat left the crate' },
      { id: 'lamp', x: 548, y: 300, r: 40, label: 'the street lamp went mint' },
      { id: 'poster', x: 84, y: 238, r: 42, label: 'the poster lost its star' },
      { id: 'flowers', x: 300, y: 486, r: 44, label: 'the window-box flowers changed' },
    ],
  },
  {
    id: 'observatory',
    name: 'Desert Observatory',
    place: 'One clear night, two skies',
    difficulty: 'Easy',
    par: 105,
    accent: '#8fd0ff',
    diffs: [
      { id: 'moon', x: 492, y: 96, r: 44, label: 'the moon shrank' },
      { id: 'dome-slit', x: 300, y: 168, r: 50, label: 'the dome slit closed' },
      { id: 'telescope', x: 392, y: 300, r: 48, label: 'the telescope swung round' },
      { id: 'cactus-arm', x: 96, y: 402, r: 44, label: 'the cactus grew an arm' },
      { id: 'sign', x: 150, y: 500, r: 46, label: 'the sign reads differently' },
      { id: 'lights', x: 452, y: 428, r: 48, label: 'a string-light bulb went out' },
      { id: 'fox', x: 516, y: 522, r: 42, label: 'the desert fox wandered off' },
      { id: 'flag', x: 196, y: 262, r: 40, label: 'the pennant changed colour' },
    ],
  },
  {
    id: 'reef',
    name: 'The Reef Tank',
    place: 'Feeding time at the aquarium',
    difficulty: 'Steady',
    par: 115,
    accent: '#5ee0b8',
    diffs: [
      { id: 'turtle', x: 150, y: 150, r: 54, label: 'the turtle turned around' },
      { id: 'angelfish', x: 438, y: 176, r: 46, label: 'the angelfish lost its stripes' },
      { id: 'chest', x: 486, y: 500, r: 50, label: 'the chest lid opened' },
      { id: 'starfish', x: 110, y: 516, r: 42, label: 'the starfish changed colour' },
      { id: 'bubbles', x: 318, y: 120, r: 44, label: 'extra bubbles rose up' },
      { id: 'helmet', x: 250, y: 470, r: 48, label: 'the diving helmet moved' },
      { id: 'coral', x: 372, y: 430, r: 48, label: 'the fan coral turned violet' },
      { id: 'seahorse', x: 548, y: 330, r: 40, label: 'the seahorse vanished' },
      { id: 'sign-shell', x: 66, y: 330, r: 40, label: 'the shell sign flipped its arrow' },
    ],
  },
  {
    id: 'cablecar',
    name: 'Cable-Car Station',
    place: 'First snow above the pines',
    difficulty: 'Tricky',
    par: 125,
    accent: '#ffd166',
    diffs: [
      { id: 'car-colour', x: 428, y: 208, r: 52, label: 'the far cable car turned green' },
      { id: 'station-clock', x: 300, y: 330, r: 42, label: 'the station clock jumped' },
      { id: 'skis', x: 132, y: 470, r: 46, label: 'a pair of skis went missing' },
      { id: 'banner', x: 300, y: 428, r: 52, label: 'the banner word changed' },
      { id: 'snowman', x: 512, y: 496, r: 46, label: 'the snowman lost its scarf' },
      { id: 'pine-star', x: 84, y: 300, r: 42, label: 'the pine-top star went out' },
      { id: 'window-cat', x: 452, y: 386, r: 40, label: 'the cat left the warm window' },
      { id: 'flags', x: 258, y: 204, r: 44, label: 'one pennant changed colour' },
      { id: 'lamp-pair', x: 548, y: 420, r: 40, label: 'a platform lamp changed' },
    ],
  },
  {
    id: 'bakery',
    name: 'The Night Bakery',
    place: 'Bread out of the oven at dawn',
    difficulty: 'Hard',
    par: 135,
    accent: '#ff9e7a',
    diffs: [
      { id: 'menu', x: 116, y: 168, r: 50, label: 'the menu price changed' },
      { id: 'loaves', x: 330, y: 210, r: 52, label: 'a loaf left the top shelf' },
      { id: 'oven-glow', x: 486, y: 360, r: 52, label: 'the oven fire died down' },
      { id: 'jar', x: 196, y: 330, r: 42, label: 'the jam jar changed flavour' },
      { id: 'bunting', x: 392, y: 98, r: 48, label: 'one bunting flag changed' },
      { id: 'cat-bakery', x: 96, y: 492, r: 46, label: 'the bakery cat woke up' },
      { id: 'scale', x: 392, y: 452, r: 46, label: 'the scale needle swung' },
      { id: 'pretzel', x: 516, y: 168, r: 44, label: 'the pretzel sign lost its salt' },
      { id: 'stool', x: 250, y: 520, r: 44, label: 'the stool cushion changed' },
    ],
  },
  {
    id: 'dome',
    name: 'The Botanical Dome',
    place: 'Morning mist under the glass',
    difficulty: 'Expert',
    par: 150,
    accent: '#9be15d',
    diffs: [
      { id: 'fountain', x: 300, y: 452, r: 56, label: 'the fountain jet changed shape' },
      { id: 'butterfly', x: 140, y: 190, r: 44, label: 'the butterfly changed wings' },
      { id: 'orchid', x: 468, y: 300, r: 46, label: 'the orchid bloomed pink' },
      { id: 'bench-book', x: 168, y: 500, r: 46, label: 'the book left the bench' },
      { id: 'bird', x: 430, y: 140, r: 42, label: 'the little bird flew off' },
      { id: 'sign-dome', x: 84, y: 380, r: 44, label: 'the plant label changed' },
      { id: 'pots', x: 520, y: 500, r: 46, label: 'a terracotta pot cracked' },
      { id: 'lantern', x: 300, y: 120, r: 44, label: 'the hanging lantern dimmed' },
      { id: 'frog', x: 392, y: 540, r: 40, label: 'the frog hopped away' },
      { id: 'fern', x: 220, y: 320, r: 48, label: 'the fern grew a new frond' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) || SCENES[0];
}
