// What Goldilocks says and counts: items, flags, tasks (the nine steps of the path) and the events that tie the maps together. Every
// line of text goes through `T` (text.mjs), so every line carries its Spanish and the build fails for one without. There is no
// creature, move or encounter table: nothing in the game fights.

import { COMMONS, CROSSING, QUARTER, STEPS, WORKS } from './layout.mjs';
import { T } from './text.mjs';

const beacon = ([x, y], map) => `beacon:${x},${y}${map ? `@${map}` : ''}`;
const say = (pages, speaker) => ({ do: 'say', pages, ...(speaker ? { speaker } : {}) });
const flag = (id, value) => (value === undefined ? { flag: id } : { flag: id, value });
const cmp = (id, op, value) => ({ flag: id, op, value });
const fill = ([x, y], map) => ({ do: 'deed', kind: 'task', place: { x, y }, radius: 1, amount: 1, ...(map ? { map } : {}) });
const VIGIL = T('Vigil', 'Vigil');

export const ITEMS = [
  { id: 'sheet-a', name: T('Survey Sheet, North', 'Hoja del Levantamiento, Norte'), kind: 'key', description: T('One corner of the town, drawn with great care and no sense of the rest.', 'Un rincón del pueblo, dibujado con gran cuidado y sin idea del resto.') },
  { id: 'sheet-b', name: T('Survey Sheet, South', 'Hoja del Levantamiento, Sur'), kind: 'key', description: T('Another corner, drawn by somebody else, in a different scale.', 'Otro rincón, dibujado por otra persona, a otra escala.') },
  { id: 'sheet-c', name: T('Survey Sheet, House', 'Hoja del Levantamiento, Casa'), kind: 'key', description: T('The corner that was kept indoors, and so never compared with the rest.', 'El rincón que se guardó en casa y por eso nunca se comparó con el resto.') },
  { id: 'world-chart', name: T('World Chart', 'Carta del Mundo'), kind: 'key', description: T('The three sheets pinned as one, with every gap marked instead of hidden.', 'Las tres hojas prendidas como una, con cada hueco marcado en vez de oculto.') },
  { id: 'keystone', name: T('Keystone', 'Piedra clave'), kind: 'key', description: T('The stone from under the heart of the empty bay. Every bay of the yard was made from the shape it holds.', 'La piedra de debajo del corazón de la bahía vacía. Cada bahía del patio se hizo con la forma que guarda.') },
  { id: 'template-plate', name: T('Template Plate', 'Placa de plantilla'), kind: 'key', description: T('A plate pressed with the pattern of the bays: make it once, reuse it wherever the same shape is needed.', 'Una placa estampada con el patrón de las bahías: hazla una vez y reutilízala donde haga falta la misma forma.') },
  { id: 'share-token', name: T('Share Token', 'Ficha de reparto'), kind: 'key', description: T('One share of the world, the same size as every other share.', 'Una porción del mundo, del mismo tamaño que todas las demás.') },
  { id: 'evidence-slip', name: T('Evidence Slip', 'Hoja de pruebas'), kind: 'key', description: T('A reading of harm that can be shown, with its place and its hour. Not a verdict.', 'Una lectura de un daño que puede demostrarse, con su lugar y su hora. No un veredicto.') },
];

/** What Vigil says the first time the walker steps onto each later map: where this is, and what the night asks of it. */
const ARRIVALS = [
  ['works', WORKS.arrival, [
    T('"These are the Works: a hall of mirrors, a yard of patterns and a switchyard, built by three crews who never spoke. Three steps are done here, west to east."', '"Estos son los Talleres: una sala de espejos, un patio de patrones y un patio de maniobras, levantados por tres cuadrillas que nunca se hablaron. Aquí se dan tres pasos, de oeste a este."'),
    T('"Before I touch anything, you may check how I behave. The hall is for that. Your journal keeps the step we are on."', '"Antes de que yo toque nada, puedes comprobar cómo me comporto. La sala es para eso. Tu diario guarda el paso en el que estamos."'),
  ]],
  ['commons', COMMONS.arrival, [
    T('"The Commons: a market, a hearing room and a garden of gauges. The machinery stands now, so the next three steps are about people: enough for everyone, a fair hearing kept apart from the market, and a check that nothing was broken on the way."', '"El Común: un mercado, una sala de audiencias y un jardín de medidores. La maquinaria ya está en pie, así que los tres pasos siguientes tratan de la gente: suficiente para todos, una audiencia justa aparte del mercado y una comprobación de que nada se rompió por el camino."'),
  ]],
  ['crossing', CROSSING.arrival, [
    T('"The Crossing. A river, one footbridge, and a hill the sun comes up behind. Two steps are left: nobody stays on the old bank, and then the work that does not end."', '"El Cruce. Un río, una sola pasarela y una colina tras la que sale el sol. Quedan dos pasos: que nadie se quede en la orilla vieja, y luego el trabajo que no termina."'),
    T('"I said it at the start and I say it again: this is a story, and a model of one. Check it as you go."', '"Lo dije al principio y lo repito: esto es un cuento, y un modelo de uno. Compruébalo mientras caminas."'),
  ]],
];

export const FLAGS = [
  { id: 'world-charted', kind: 'flag' },
  { id: 'habit', kind: 'counter', initial: 0 },
  { id: 'template-set', kind: 'flag' },
  { id: 'pattern-found', kind: 'flag' },
  { id: 'board-ready', kind: 'flag' },
  { id: 'stack', kind: 'counter', initial: 0 },
  { id: 'tokens-given', kind: 'flag' },
  { id: 'fed', kind: 'counter', initial: 0 },
  ...COMMONS.homes.map(h => ({ id: `fed-${h.id}`, kind: 'flag' })),
  { id: 'evidence-taken', kind: 'flag' },
  { id: 'process', kind: 'counter', initial: 0 },
  ...COMMONS.dials.map(d => ({ id: `lever-${d.id}`, kind: 'counter', initial: 0 })),
  { id: 'verified', kind: 'flag' },
  { id: 'crossed', kind: 'counter', initial: 0 },
  { id: 'took-slow', kind: 'flag' },
  { id: 'took-intel', kind: 'flag' },
  { id: 'took-infra', kind: 'flag' },
  { id: 'took-econ', kind: 'flag' },
  { id: 'took-central', kind: 'flag' },
  { id: 'shortcuts', kind: 'counter', initial: 0 },
  { id: 'morning', kind: 'flag' },
  ...ARRIVALS.map(([map]) => ({ id: `arrived-${map}`, kind: 'flag' })),
];

const done = id => flag(`task:${id}`);

export const TASKS = [
  {
    id: STEPS[0], name: T('Reconstruct the shared world', 'Reconstruir el mundo compartido'), hint: T('Find the three survey sheets and pin them together on the table in the Chart House.', 'Encuentra las tres hojas del levantamiento y préndelas juntas en la mesa de la Casa de las Cartas.'),
    region: T('Chart House', 'Casa de las Cartas'), map: 'quarter', when: flag('world-charted'),
    done: [fill(QUARTER.fillPlace), say([T('The Chart House comes up out of the gray, wall by wall, in the blue of a good plan.', 'La Casa de las Cartas emerge del gris, pared a pared, en el azul de un buen plano.')])],
  },
  {
    id: STEPS[1], name: T('Predict how it will behave', 'Prever cómo se comportará'), hint: T('Take the chart to the Mirror Hall and strike the three plates in the order Vigil does things.', 'Lleva la carta a la Sala del Espejo y golpea las tres placas en el orden en que Vigil hace las cosas.'),
    region: T('Mirror Hall', 'Sala del Espejo'), map: 'works', when: cmp('habit', '==', 3),
    done: [fill(WORKS.fillHall), say([T('The Mirror Hall takes its color in violet, deepest at the glass.', 'La Sala del Espejo toma su color en violeta, más hondo junto al cristal.')])],
  },
  {
    id: STEPS[2], name: T('Discover the reusable architecture', 'Descubrir la arquitectura reutilizable'), hint: T('Read the Pattern Yard from above, dig under the heart of the empty bay and set what you find in the socket.', 'Lee el Patio de los Patrones desde arriba, cava bajo el corazón de la bahía vacía y coloca lo que encuentres en el zócalo.'),
    region: T('Pattern Yard', 'Patio de los Patrones'), map: 'works', when: flag('template-set'),
    done: [fill(WORKS.fillYard), say([T('Every bay of the yard lights from one template, green, and the same.', 'Cada bahía del patio se enciende desde una sola plantilla, verde y la misma.')])],
  },
  {
    id: STEPS[3], name: T('Coordinate the whole stack', 'Coordinar toda la pila'), hint: T('Slot the template into the board and raise the five levers from the lowest to the highest, then light the lamp at the top.', 'Encaja la plantilla en el tablero y levanta las cinco palancas de la más baja a la más alta; luego enciende la lámpara de arriba.'),
    region: T('Switchyard', 'Patio de Maniobras'), map: 'works', when: { all: [cmp('stack', '==', 5), flag(beacon(WORKS.grid))] },
    done: [fill(WORKS.fillSwitch), say([T('The Switchyard glows blue along its cables, from the ground to the highest wire.', 'El Patio de Maniobras brilla en azul a lo largo de sus cables, del suelo al hilo más alto.')])],
  },
  {
    id: STEPS[4], name: T('Establish prosperity for everyone', 'Establecer prosperidad para todos'), hint: T('Take the three tokens from the stall and give one to each household in the Commons Market.', 'Toma las tres fichas del puesto y da una a cada hogar del Mercado Común.'),
    region: T('Commons Market', 'Mercado Común'), map: 'commons', when: cmp('fed', '==', 3),
    done: [fill(COMMONS.fillMarket), say([T('The Commons Market fills with gold, stall by stall, and every table has something on it.', 'El Mercado Común se llena de oro, puesto a puesto, y cada mesa tiene algo encima.')])],
  },
  {
    id: STEPS[5], name: T('Activate the separate branch', 'Activar la rama separada'), hint: T('Take a reading of the leaking cistern to the notice board, then hear the case at the bench and take it to the appeal desk.', 'Lleva una lectura de la cisterna que gotea al tablero de avisos; luego oye el caso en el estrado y llévalo a la mesa de apelaciones.'),
    region: T('Hearing Room', 'Sala de Audiencias'), map: 'commons', when: cmp('process', '==', 3),
    done: [fill(COMMONS.fillHearing), say([T('The Hearing Room settles into a steady blue, apart from the market, and keeps its own books.', 'La Sala de Audiencias se asienta en un azul constante, aparte del mercado, y lleva sus propios libros.')])],
  },
  {
    id: STEPS[6], name: T('Verify safety, rights, ecology and capacity', 'Verificar seguridad, derechos, ecología y capacidad'), hint: T('Read the four gauges in the Gauge Garden, set each lever to what its gauge asks, and press the seal.', 'Lee los cuatro medidores del Jardín de Medidores, coloca cada palanca como pide su medidor y pulsa el sello.'),
    region: T('Gauge Garden', 'Jardín de Medidores'), map: 'commons', when: flag('verified'),
    done: [fill(COMMONS.fillGarden), say([T('The Gauge Garden greens from its four gauges outward, and the needles hold still.', 'El Jardín de Medidores verdea desde sus cuatro medidores hacia fuera y las agujas se quedan quietas.')])],
  },
  {
    id: STEPS[7], name: T('Bring everyone across', 'Llevar a todos al otro lado'), hint: T('From behind the rail, read the pips on the three masts, take the households across the bridge in their order and light the far lamp.', 'Desde detrás de la barandilla, lee los puntos de los tres mástiles, lleva a los hogares por el puente en su orden y enciende la lámpara lejana.'),
    region: T('Footbridge', 'Pasarela'), map: 'crossing', when: { all: [cmp('crossed', '==', 3), flag(beacon(CROSSING.farLamp))] },
    done: [fill(CROSSING.fillBridge), say([T('The Footbridge takes its color in a long cyan line, bank to bank, with nobody left on the far side of it.', 'La Pasarela toma su color en una larga línea cian, de orilla a orilla, sin nadie que quede al otro lado.')])],
  },
  {
    id: STEPS[8], name: T('Keep improving', 'Seguir mejorando'), hint: T('Put back every broker\'s offer, climb the Morning Hill and light the lamp at the top.', 'Devuelve todas las ofertas de los corredores, sube a la Colina de la Mañana y enciende la lámpara de la cima.'),
    region: T('Morning Hill', 'Colina de la Mañana'), map: 'crossing',
    when: { all: [...STEPS.slice(0, 8).map(done), cmp('shortcuts', '==', 0), flag(beacon(CROSSING.summit))] },
    done: [fill(CROSSING.fillHill), say([T('The lamp at the top catches, and the hill goes gold from the summit down.', 'La lámpara de la cima prende y la colina se vuelve dorada desde la cumbre hacia abajo.')])],
  },
];

/** The gates, in the order the steps open them: the task that opens each, and the sentence said. */
const GATES = [
  ['gate-1', 'quarter', STEPS[0], T('The lane gate swings open on its own. East of it, the night goes on.', 'La puerta de la calle se abre sola. Al este, la noche sigue.')],
  ['gate-2', 'works', STEPS[1], T('The plank gate to the Pattern Yard slides back. The mirror has been checked.', 'La puerta de tablas hacia el Patio de los Patrones se corre. El espejo ha sido comprobado.')],
  ['gate-3', 'works', STEPS[2], T('The way to the Switchyard opens. The yard has its template.', 'El camino al Patio de Maniobras se abre. El patio tiene su plantilla.')],
  ['gate-4', 'works', STEPS[3], T('The Works gate lifts. The stack stands, and the road east is open.', 'La puerta de los Talleres se levanta. La pila está en pie y el camino al este está abierto.')],
  ['gate-5', 'commons', STEPS[4], T('The door of the Hearing Room is unbarred. Nobody in the market is hungry now.', 'La puerta de la Sala de Audiencias se desatranca. Nadie en el mercado pasa hambre ya.')],
  ['gate-6', 'commons', STEPS[5], T('The garden door opens. The case is closed, and the finding stands.', 'La puerta del jardín se abre. El caso está cerrado y el fallo se mantiene.')],
  ['gate-7', 'commons', STEPS[6], T('The garden gate opens. Every gauge has been checked.', 'La puerta del jardín se abre. Cada medidor se ha comprobado.')],
  ['gate-8', 'crossing', STEPS[7], T('The east gate opens, and the hill rises beyond it.', 'La puerta del este se abre y la colina se alza más allá.')],
];

export const EVENTS = [
  {
    id: 'the-night-begins',
    map: 'quarter',
    trigger: { kind: 'start' },
    steps: [
      say([T('You lie down in a town of separate pieces, whose streets never quite meet.', 'Te acuestas en un pueblo de piezas separadas, cuyas calles nunca llegan a encontrarse.')]),
      { do: 'fade', to: 'black', seconds: 0.8 },
      { do: 'wait', seconds: 0.2 },
      { do: 'fade', to: 'clear', seconds: 1 },
      say([T('A patient voice begins to count. It calls itself Vigil, and asks for one night.', 'Una voz paciente empieza a contar. Se llama Vigil y pide una noche.')], VIGIL),
    ],
  },
  ...GATES.map(([gate, map, task, text]) => ({ id: `open-${gate}`, map, trigger: { kind: 'flag', flag: `task:${task}` }, steps: [{ do: 'hide', entity: gate }, say([text])] })),
  // A warp sets the walker down without a step, so the lines wait on the three tiles a first step from the arrival can reach.
  ...ARRIVALS.flatMap(([map, [x, y], pages]) => [['east', x + 1, y], ['north', x, y - 1], ['south', x, y + 1]].map(([side, tx, ty]) => ({
    id: `arrive-${map}-${side}`, map, trigger: { kind: 'enter', x: tx, y: ty }, when: flag(`arrived-${map}`, false),
    steps: [{ do: 'set', flag: `arrived-${map}` }, say(pages, VIGIL)],
  }))),
  {
    id: 'yard-heart',
    map: 'works',
    trigger: { kind: 'enter', x: WORKS.heart[0], y: WORKS.heart[1] },
    when: flag('pattern-found', false),
    steps: [
      { do: 'set', flag: 'pattern-found' },
      { do: 'give', item: 'keystone' },
      { do: 'deed', kind: 'glow', place: { x: WORKS.heart[0], y: WORKS.heart[1] }, radius: 5, amount: 0.5 },
      say([T('You stand at the heart of the empty bay, and something shifts under your boot: the stone every other bay was shaped from. You lift it out. It is heavier than it looks, and it is warm.', 'Estás en el corazón de la bahía vacía y algo se mueve bajo tu bota: la piedra a partir de la cual se formaron las demás bahías. La sacas. Pesa más de lo que parece y está tibia.'), T('"Make a shape once," says Vigil, "and reuse it. Take it to the socket."', '"Haz una forma una vez", dice Vigil, "y reutilízala. Llévala al zócalo."')], VIGIL),
    ],
  },
  {
    id: 'the-morning',
    map: 'crossing',
    trigger: { kind: 'interact', entity: 'ledger' },
    when: { all: [done(STEPS[8]), flag('morning', false)] },
    steps: [
      say([
        T('You open the ledger at the first blank page. Behind you, at the foot of the hill, a lamp you did not light is lit.', 'Abres el libro en la primera página en blanco. A tu espalda, al pie de la colina, hay una lámpara encendida que no encendiste tú.'),
      ]),
      { do: 'look-at', entity: 'ledger' },
      { do: 'fade', to: 'black', seconds: 1.5 },
      { do: 'wait', seconds: 1 },
      { do: 'set', flag: 'morning' },
      fill(QUARTER.lane, 'quarter'),
      { do: 'fade', to: 'clear', seconds: 2.5 },
      say([
        T('Morning. The same town, the same streets, the same people, and now they meet: the lamps keep one hour, the sheets agree, and nobody has been left on the wrong bank of anything.', 'Amanece. El mismo pueblo, las mismas calles, la misma gente, y ahora se encuentran: las lámparas guardan una sola hora, las hojas coinciden y nadie se ha quedado en la orilla equivocada de nada.'),
        T('Share the world once. Exchange the differences. Rebuild only what is needed. It was a story, and a model; the checking is still yours, and it begins tomorrow.', 'Comparte el mundo una vez. Intercambia las diferencias. Reconstruye solo lo necesario. Fue un cuento y un modelo; la comprobación sigue siendo tuya y empieza mañana.'),
      ], VIGIL),
      { do: 'look-at' },
    ],
  },
];
