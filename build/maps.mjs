// Goldilocks's four maps, painted from the layout beside this file. Each hides its answer from two of the three views:
//  - the Pattern Yard lays three bays of plan stones and leaves the fourth place empty; the pattern is plain from above and
//    only a few stripes of stone on the ground (top-down);
//  - the Gauge Garden paints four dials on four walls, one needle low, one high, two as they should be, and the four walls
//    share one plaster top, so from above they are alike; each is read close to, at eye level (first person);
//  - the Crossing lays three masts behind a rail three quarters of a tile tall: the first-person eye (half a tile up) is
//    stopped by the rail, and the chase camera (nine tenths up) sees over it to the pips on each mast (chase).

import { COMMONS, CROSSING, QUARTER, WORKS } from './layout.mjs';
import { Canvas, cmp, flag, has, person, say, sign } from './canvas.mjs';
import { KIND } from './tileset.mjs';
import { BRIDGE_MUSIC, CHART_MUSIC, GARDEN_MUSIC, HEARING_MUSIC, LANE_MUSIC, MARKET_MUSIC, MIRROR_MUSIC, MORNING_MUSIC, PATTERN_MUSIC, YARD_MUSIC } from './music.mjs';
import { T } from './text.mjs';

const VIGIL = T('Vigil', 'Vigil');
const BROKER = T('Broker', 'Corredor');

/** A gate: a barred way that a task opens. */
const gate = (id, [x, y], text, facing = 'east') => ({ id, kind: 'gate', sprite: 'gate', x, y, facing, interact: { text } });

/** A broker, who offers one of the five other orders as a shortcut and takes it back. */
function broker(id, spot, name, { offer, cost, undo, took, shortcut, place, radius = 4 }) {
  return person(id, 'broker', spot, 'south', [
    { when: flag(took), steps: [{ do: 'set', flag: took, value: false }, { do: 'add', flag: 'shortcuts', amount: -1 }, say([undo], BROKER)] },
    {
      steps: [
        { do: 'set', flag: took },
        { do: 'add', flag: 'shortcuts', amount: 1 },
        { do: 'deed', kind: 'glimpse', place: { x: place[0], y: place[1] }, radius, amount: 0.7 },
        say([offer, cost], BROKER),
      ],
    },
  ]);
}

// ---- The Quarter ---------------------------------------------------------------------------------------------------

function quarter() {
  const Q = QUARTER;
  const c = new Canvas('quarter', Q.width, Q.height, [
    { name: T('Bedside Lane', 'Calle de la Cabecera'), hue: 40, order: { mode: 'both' }, mist: { hue: 40, strength: 0.1 }, music: LANE_MUSIC, sky: { top: [0.06, 0.08, 0.22], horizon: [0.42, 0.34, 0.5] } },
    { name: T('Chart House', 'Casa de las Cartas'), hue: 210, order: { mode: 'clockwise' }, mist: { hue: 210, strength: 0.12 }, music: CHART_MUSIC, sky: { top: [0.08, 0.12, 0.3], horizon: [0.46, 0.5, 0.7] } },
  ]);
  c.rect(0, 0, c.width - 1, c.height - 1, 'lane');
  c.border();
  c.rect(1, 12, c.width - 2, 12, 'cobble');
  c.rect(9, 7, 11, 7, 'cobble');
  c.rect(2, 12, 2, 12, 'cobble');
  const H = Q.house;
  c.rect(H.x0, H.y0, H.x1, H.y1, 'floor');
  c.outline(H.x0, H.y0, H.x1, H.y1, 'brick');
  c.opening(...Q.doorway, 'floor');
  c.region(H.x0, H.y0, H.x1, H.y1, 1);
  // Two sleeping houses in the lane, and a handful of grass tufts away from everything that matters.
  c.walls(2, 3, 4, 5, 'brick');
  c.walls(6, 2, 9, 4, 'brick');
  c.walls(2, 14, 5, 14, 'brick');
  c.tufts(0.12, 31);
  c.opening(...Q.warp, 'cobble');

  c.entity(sign('lane-sign', Q.laneSign, T('BEDSIDE LANE. Vigil says this is only a story, and a model of one: not a prophecy and not a proof. Everything in this town works, and nothing joins. Three sheets of the survey lie about, and the Chart House, east of the lane, is where they are pinned together.', 'CALLE DE LA CABECERA. Vigil dice que esto es solo un cuento, y el modelo de uno: ni una profecía ni una prueba. Todo en este pueblo funciona y nada se une. Hay tres hojas del levantamiento por ahí, y la Casa de las Cartas, al este de la calle, es donde se prenden juntas.'), 'east'));
  for (const sheet of Q.sheets) {
    c.entity({
      id: sheet.id, kind: 'item', sprite: 'scrap', x: sheet.at[0], y: sheet.at[1], facing: 'south',
      script: [{ steps: [{ do: 'give', item: sheet.id }, { do: 'hide', entity: sheet.id }, say([T('A sheet of the town survey, in somebody\'s careful hand. It maps one corner and says nothing of the rest.', 'Una hoja del levantamiento del pueblo, con letra cuidadosa. Dibuja un rincón y no dice nada del resto.')])] }],
    });
  }
  c.entity(sign('pin-sign', Q.pinSign, T('THE CHART HOUSE. A world drawn many times is one world drawn badly. Pin every sheet to the table, once, and let them agree.', 'LA CASA DE LAS CARTAS. Un mundo dibujado muchas veces es un mundo dibujado mal. Prende cada hoja a la mesa, una vez, y deja que coincidan.'), 'south'));
  c.entity({
    id: 'chart-table', kind: 'table', sprite: 'desk', x: Q.table[0], y: Q.table[1], facing: 'south',
    script: [
      { when: flag('took-slow'), steps: [say([T('The sheets will not merge. Each was mended on its own, one street at a time, and the table cannot find the seams between them. The broker\'s offer has to go back before the chart can be one.', 'Las hojas no se unen. Cada una se remendó por su cuenta, calle a calle, y la mesa no encuentra las costuras entre ellas. La oferta del corredor tiene que volver antes de que la carta pueda ser una.')])] },
      { when: flag('world-charted'), steps: [say([T('The chart lies flat on the table, one world, with every seam shown.', 'La carta yace plana sobre la mesa, un solo mundo, con cada costura a la vista.')])] },
      {
        when: { all: [has('sheet-a'), has('sheet-b'), has('sheet-c')] },
        steps: [
          { do: 'take', item: 'sheet-a' }, { do: 'take', item: 'sheet-b' }, { do: 'take', item: 'sheet-c' },
          { do: 'give', item: 'world-chart' },
          { do: 'set', flag: 'world-charted' },
          say([T('You pin the three sheets where their edges agree. Where they do not, the table marks the gap instead of hiding it.', 'Prendes las tres hojas donde sus bordes coinciden. Donde no, la mesa marca el hueco en vez de ocultarlo.'), T('A thin voice, from the lamp above: "That is the shared world, as well as it can be drawn tonight. Keep the chart. I will need it."', 'Una voz fina, desde la lámpara de arriba: "Ese es el mundo compartido, tan bien como puede dibujarse esta noche. Guarda la carta. La necesitaré."')], VIGIL),
        ],
      },
      { steps: [say([T('Three sheets belong here, and you are not yet holding all of them. Two are in the lane and one is in this house.', 'Aquí van tres hojas y aún no las tienes todas. Dos están en la calle y una en esta casa.')])] },
    ],
  });
  c.entity(broker('broker-slow', Q.broker, BROKER, {
    took: 'took-slow', place: [8, 11],
    offer: T('A broker in a bright coat leans on the lane lamp. "Why trouble the whole town? Mend one street, then the next, and never be asked to join them. Take my offer and the lane is color tonight." The lane brightens at once.', 'Un corredor de abrigo brillante se apoya en la farola de la calle. "¿Para qué molestar a todo el pueblo? Remienda una calle, luego la siguiente, y que nadie te pida unirlas. Acepta mi oferta y la calle será de color esta noche." La calle se ilumina de golpe.'),
    cost: T('Slow increments: the color is real and so are its seams. The chart table will not merge what was mended one street at a time. Speak to him again to put the offer back.', 'Mejoras lentas: el color es real y también lo son sus costuras. La mesa de cartas no unirá lo que se remendó calle a calle. Háblale otra vez para devolver la oferta.'),
    undo: T('You hand the offer back. The broker shrugs, and the lane dims to what it has earned.', 'Devuelves la oferta. El corredor se encoge de hombros y la calle se apaga hasta lo que ha merecido.'),
  }));
  c.entity(gate('gate-1', Q.gate, T('The lane gate is barred. Nothing leaves the Quarter until its world has been charted.', 'La puerta de la calle está atrancada. Nada sale del Barrio hasta que se haya trazado su mundo.')));
  c.warp(...Q.warp, { map: 'works', x: WORKS.arrival[0], y: WORKS.arrival[1], facing: 'east' });
  return c;
}

// ---- The Works -----------------------------------------------------------------------------------------------------

function works() {
  const W = WORKS;
  const c = new Canvas('works', W.width, W.height, [
    { name: T('Mirror Hall', 'Sala del Espejo'), hue: 285, order: { mode: 'counter' }, mist: { hue: 285, strength: 0.12 }, music: MIRROR_MUSIC, sky: { top: [0.12, 0.1, 0.3], horizon: [0.5, 0.42, 0.7] } },
    { name: T('Pattern Yard', 'Patio de los Patrones'), hue: 130, order: { mode: 'both' }, mist: { hue: 130, strength: 0.08 }, music: PATTERN_MUSIC, sky: { top: [0.08, 0.2, 0.28], horizon: [0.46, 0.66, 0.6] } },
    { name: T('Switchyard', 'Patio de Maniobras'), hue: 215, order: { mode: 'clockwise' }, music: YARD_MUSIC, sky: { top: [0.2, 0.1, 0.2], horizon: [0.78, 0.46, 0.4] } },
  ]);
  c.rect(0, 0, c.width - 1, c.height - 1, 'cobble');
  c.region(0, 0, 9, c.height - 1, 0);
  c.region(10, 0, 25, c.height - 1, 1);
  c.region(26, 0, c.width - 1, c.height - 1, 2);
  // The Mirror Hall.
  c.rect(W.hall.x0, W.hall.y0, W.hall.x1, W.hall.y1, 'floor');
  // The Yard: cobble, with three bays of plan stones.
  for (const [bx, by] of W.bays) for (let y = by; y < by + 5; y++) for (let x = bx; x < bx + 5; x++) if (x === bx || x === bx + 4 || y === by || y === by + 4) c.ground[c.at(x, y)] = KIND.plan;
  // The Switchyard: wire plating, a stair of five levels, a plateau.
  c.rect(W.yardEast.x0, 8, W.yardEast.x1, W.yardEast.y1, 'wire');
  c.rect(W.yardEast.x0, W.yardEast.y0, W.yardEast.x1, 7, 'brick');
  c.walls(W.yardEast.x0, W.yardEast.y0, W.yardEast.x1, 7, 'brick');
  c.border();
  c.walls(9, 1, 9, 16, 'brick');
  c.opening(...W.gate2, 'floor');
  c.walls(25, 1, 25, 16, 'brick');
  c.opening(...W.gate3, 'cobble');
  for (const [y, n] of Object.entries(W.stairLevels)) c.level(W.yardEast.x0, Number(y), W.yardEast.x1, Number(y), n);
  c.level(W.yardEast.x0, 16, W.yardEast.x1, 16, 0);
  c.opening(...W.exit, 'wire');
  c.level(W.exit[0], W.exit[1], W.exit[0], W.exit[1], 4);
  c.opening(...W.warp, 'cobble');
  c.wall(...W.grid, 'beacon');

  // The Mirror Hall.
  const habit = [
    T('FIRST HABIT. Before it moves a thing, it listens. A model of its behavior that starts anywhere else is a poor model.', 'PRIMER HÁBITO. Antes de mover nada, escucha. Un modelo de su conducta que empiece en otro punto es un mal modelo.'),
    T('SECOND HABIT. Having listened, it shares what it has learned, so nobody has to learn the same thing twice.', 'SEGUNDO HÁBITO. Tras escuchar, comparte lo aprendido, para que nadie tenga que aprender lo mismo dos veces.'),
    T('THIRD HABIT. Only then does it act, and it acts where it was asked to. Predict it in that order and it will not surprise you.', 'TERCER HÁBITO. Solo entonces actúa, y actúa donde se le pidió. Prevéelo en ese orden y no te sorprenderá.'),
  ];
  W.habits.forEach((h, i) => c.entity(sign(h.id, h.at, habit[i], 'south')));
  const jam = { when: flag('took-intel'), steps: [say([T('The plate rings before you touch it: the mirror has already answered, faster than anyone could listen. An answer with nothing behind it cannot be predicted. The broker\'s offer has to go back.', 'La placa suena antes de tocarla: el espejo ya respondió, más rápido de lo que nadie podría escuchar. Una respuesta sin nada detrás no se puede prever. La oferta del corredor tiene que volver.')])] };
  const noChart = { when: cmp('item:world-chart', '<', 1), steps: [say([T('The mirror is blank. A model needs a world to look at: bring the chart from the Chart House.', 'El espejo está en blanco. Un modelo necesita un mundo que mirar: trae la carta de la Casa de las Cartas.')])] };
  const done = { when: cmp('habit', '==', 3), steps: [say([T('The plate is warm. The mirror shows Vigil\'s habits in the order you struck them.', 'La placa está tibia. El espejo muestra los hábitos de Vigil en el orden en que los golpeaste.')])] };
  const sour = { steps: [{ do: 'set', flag: 'habit', value: 0 }, say([T('That is not what it does next. The mirror clouds, and the habits begin again.', 'Eso no es lo que hace después. El espejo se empaña y los hábitos empiezan de nuevo.')])] };
  const ring = (from, to, text) => ({ when: cmp('habit', '==', from), steps: [{ do: 'set', flag: 'habit', value: to }, ...(to === 3 ? [{ do: 'deed', kind: 'glimpse', place: { x: 4, y: 9 }, radius: 4, amount: 0.4 }] : []), say([text])] });
  const texts = [
    T('The mirror clears a little. It shows a lamp turning toward a voice.', 'El espejo se aclara un poco. Muestra una lámpara que se vuelve hacia una voz.'),
    T('A second picture joins the first: the lamp passes what it heard to its neighbors.', 'Una segunda imagen se une a la primera: la lámpara pasa lo que oyó a sus vecinas.'),
    T('A third picture: the lamp acts, once, where it was asked. The three agree, and the mirror holds them. "Yes," says a voice. "That is how I mean to behave. It is a model, not a promise. Keep checking it."', 'Una tercera imagen: la lámpara actúa, una vez, donde se le pidió. Las tres coinciden y el espejo las sostiene. "Sí", dice una voz. "Así pienso comportarme. Es un modelo, no una promesa. Sigue comprobándolo."'),
  ];
  W.order.forEach((id, i) => {
    const plate = W.plates.find(p => p.id === id);
    c.entity({ id: `plate-${id}`, kind: 'plate', sprite: 'plate', x: plate.x, y: W.plateY, facing: 'south', script: [noChart, jam, done, ring(i, i + 1, texts[i]), sour] });
  });
  c.entity(broker('broker-intel', W.brokerIntel, BROKER, {
    took: 'took-intel', place: [4, 9],
    offer: T('"Intelligence first," says a broker in a bright coat, holding out a glass. "Let the great mind arrive before anything is ready, and let it sort the rest. Take this and the whole hall is color." The hall blazes.', '"La inteligencia primero", dice un corredor de abrigo brillante, tendiendo un cristal. "Que la gran mente llegue antes de que nada esté listo y que ella ordene el resto. Toma esto y toda la sala será de color." La sala resplandece.'),
    cost: T('But a mind with no world to stand on answers before it listens. The mirror plates ring on their own and cannot be read. Speak to him again to put it back.', 'Pero una mente sin mundo en que apoyarse responde antes de escuchar. Las placas del espejo suenan solas y no se pueden leer. Háblale otra vez para devolverlo.'),
    undo: T('You give the glass back. The hall settles to its own light, and the plates wait to be struck.', 'Devuelves el cristal. La sala vuelve a su propia luz y las placas esperan a que las golpeen.'),
  }));
  c.entity(gate('gate-2', W.gate2, T('A gate of old planks. It does not open for a hand, only for a model that has been checked.', 'Una puerta de tablas viejas. No cede a una mano, solo a un modelo que se ha comprobado.'), 'east'));

  // The Pattern Yard.
  c.entity(sign('yard-sign', W.yardSign, T('THE PATTERN YARD. Where a shape repeats, build it once and reuse it. Three bays stand. The fourth place is empty, and what the pattern is made from lies under its heart. A yard is easier to read from above than from within it.', 'EL PATIO DE LOS PATRONES. Donde una forma se repite, constrúyela una vez y reutilízala. Hay tres bahías en pie. El cuarto lugar está vacío y lo que forma el patrón yace bajo su corazón. Un patio se lee mejor desde arriba que desde dentro.'), 'east'));
  c.entity({
    id: 'socket', kind: 'socket', sprite: 'desk', x: W.socket[0], y: W.socket[1], facing: 'south',
    script: [
      { when: flag('template-set'), steps: [say([T('The template stands in its socket, and the yard\'s three bays draw from it.', 'La plantilla está en su zócalo y las tres bahías del patio se sirven de ella.')])] },
      { when: has('keystone'), steps: [{ do: 'take', item: 'keystone' }, { do: 'give', item: 'template-plate' }, { do: 'set', flag: 'template-set' }, say([T('You set the keystone in the socket. It presses a plate, once, with the pattern of the bays on it: a template. "Reuse it," says Vigil, "wherever the same shape is needed. Change it once and every copy changes."', 'Colocas la piedra clave en el zócalo. Imprime una placa, una vez, con el patrón de las bahías: una plantilla. "Reutilízala", dice Vigil, "donde haga falta la misma forma. Cámbiala una vez y cambian todas las copias."')], VIGIL)] },
      { steps: [say([T('A socket the size of a keystone. It is empty. The pattern has no template yet.', 'Un zócalo del tamaño de una piedra clave. Está vacío. El patrón aún no tiene plantilla.')])] },
    ],
  });
  c.entity(gate('gate-3', W.gate3, T('The way to the Switchyard is barred until the yard has its template.', 'El camino al Patio de Maniobras está atrancado hasta que el patio tenga su plantilla.'), 'east'));

  // The Switchyard.
  c.entity({
    id: 'stack-board', kind: 'board', sprite: 'desk', x: W.board[0], y: W.board[1], facing: 'south',
    script: [
      { when: flag('board-ready'), steps: [say([T('The board shows the stack as a stair: one lever for each layer, the lowest first. "From the ground up," it says, "or the upper layers have nothing to stand on."', 'El tablero muestra la pila como una escalera: una palanca por cada capa, la más baja primero. "De abajo arriba", dice, "o las capas altas no tienen dónde apoyarse."')])] },
      { when: has('template-plate'), steps: [{ do: 'take', item: 'template-plate' }, { do: 'set', flag: 'board-ready' }, say([T('You slot the template into the board. The five levers light, each wired to one layer of the stack. Energy is the lowest, the network the highest, and each leans on the one below it.', 'Encajas la plantilla en el tablero. Las cinco palancas se encienden, cada una conectada a una capa de la pila. La energía es la más baja, la red la más alta, y cada una se apoya en la de abajo.')])] },
      { steps: [say([T('The board has a slot the shape of a template, and nothing in it. The levers do nothing until the board has a pattern to follow.', 'El tablero tiene una ranura con la forma de una plantilla, y está vacía. Las palancas no hacen nada hasta que el tablero tenga un patrón que seguir.')])] },
    ],
  });
  W.levers.forEach((l, i) => c.entity({
    id: l.id, kind: 'lever', sprite: 'lever', x: W.stairX, y: l.y, facing: 'east',
    script: [
      { when: flag('took-infra'), steps: [say([T('The lever moves and holds nothing. The steel is up and the cables are strung, but nobody is there to use them. The broker\'s offer has to go back.', 'La palanca se mueve y no sujeta nada. El acero está levantado y los cables tendidos, pero no hay nadie que los use. La oferta del corredor tiene que volver.')])] },
      { when: flag('board-ready', false), steps: [say([T('The lever is loose in its socket. The board has no template to follow.', 'La palanca baila en su zócalo. El tablero no tiene plantilla que seguir.')])] },
      { when: cmp('stack', '==', 5), steps: [say([T('The lever stays where it is, with the rest of the stack.', 'La palanca se queda donde está, con el resto de la pila.')])] },
      { when: cmp('stack', '==', i), steps: [{ do: 'set', flag: 'stack', value: i + 1 }, say([i === 0 ? T('The lowest lever clicks home. The first layer, energy, takes up the weight.', 'La palanca más baja encaja. La primera capa, la energía, carga con el peso.') : i === 4 ? T('The last lever clicks home. The network lies over every layer beneath it, and the whole stack hums as one.', 'La última palanca encaja. La red se extiende sobre todas las capas de abajo y toda la pila zumba como una.') : T('The next lever clicks home, resting on the one below it.', 'La siguiente palanca encaja, apoyada en la de abajo.')])] },
      { steps: [{ do: 'set', flag: 'stack', value: 0 }, say([T('That layer has nothing under it yet. The stack slips, and every lever springs back.', 'Esa capa aún no tiene nada debajo. La pila se desliza y todas las palancas saltan atrás.')])] },
    ],
  }));
  c.entity(sign('stack-sign', [30, 13], T('THE SWITCHYARD. Energy, materials, machines, roads and the network are one stack. Raise it from the ground up: the lowest lever first, one step at a time, the lamp at the top last.', 'EL PATIO DE MANIOBRAS. Energía, materiales, máquinas, caminos y red son una sola pila. Levántala de abajo arriba: primero la palanca más baja, paso a paso, y la lámpara de arriba la última.'), 'west'));
  c.entity(broker('broker-infra', W.brokerInfra, BROKER, {
    took: 'took-infra', place: [31, 12],
    offer: T('"Infrastructure first," says a broker in a bright coat, leaning on a girder. "Pour the steel and string the cables, and let people find a use for it later. Take this key and the yard is color." The yard flares.', '"Infraestructura primero", dice un corredor de abrigo brillante, apoyado en una viga. "Vierte el acero, tiende los cables y que la gente le encuentre uso después. Toma esta llave y el patio será de color." El patio se enciende.'),
    cost: T('But steel with no plan under it is only weight. The stack\'s levers will not hold. Speak to him again to put the key back.', 'Pero el acero sin un plan debajo es solo peso. Las palancas de la pila no sujetan. Háblale otra vez para devolver la llave.'),
    undo: T('You give the key back. The girders go quiet, and the levers wait for their order.', 'Devuelves la llave. Las vigas callan y las palancas esperan su orden.'),
  }));
  c.entity(gate('gate-4', W.gate4, T('The Works gate is barred while the stack is down.', 'La puerta de los Talleres está atrancada mientras la pila está caída.')));
  c.warp(...W.warp, { map: 'quarter', x: QUARTER.warp[0] - 1, y: QUARTER.warp[1], facing: 'west' });
  c.warp(...W.exit, { map: 'commons', x: COMMONS.arrival[0], y: COMMONS.arrival[1], facing: 'east' });
  return c;
}

// ---- The Commons ---------------------------------------------------------------------------------------------------

function commons() {
  const K = COMMONS;
  const c = new Canvas('commons', K.width, K.height, [
    { name: T('Commons Market', 'Mercado Común'), hue: 55, order: { mode: 'both' }, mist: { hue: 55, strength: 0.1 }, music: MARKET_MUSIC, sky: { top: [0.16, 0.14, 0.3], horizon: [0.8, 0.6, 0.5] } },
    { name: T('Hearing Room', 'Sala de Audiencias'), hue: 230, order: { mode: 'counter' }, mist: { hue: 230, strength: 0.12 }, music: HEARING_MUSIC, sky: { top: [0.1, 0.14, 0.32], horizon: [0.5, 0.56, 0.78] } },
    { name: T('Gauge Garden', 'Jardín de Medidores'), hue: 160, order: { mode: 'clockwise' }, mist: { hue: 160, strength: 0.1 }, music: GARDEN_MUSIC, sky: { top: [0.08, 0.2, 0.26], horizon: [0.5, 0.74, 0.62] } },
  ]);
  c.rect(0, 0, c.width - 1, c.height - 1, 'lane');
  c.region(0, 0, 11, c.height - 1, 0);
  c.region(12, 0, 22, c.height - 1, 1);
  c.region(23, 0, c.width - 1, c.height - 1, 2);
  c.rect(1, 9, 10, 9, 'cobble');
  c.tufts(0.15, 41, (x) => x < 11);
  const Hl = K.hall;
  c.rect(Hl.x0, Hl.y0, Hl.x1, Hl.y1, 'floor');
  c.rect(K.garden.x0, K.garden.y0, K.garden.x1, K.garden.y1, 'grass');
  c.rect(K.garden.x0, 9, K.garden.x1, 9, 'floor');
  c.border();
  c.walls(11, 1, 11, 16, 'brick');
  c.opening(...K.gate5, 'cobble');
  c.walls(22, 1, 22, 16, 'brick');
  c.opening(...K.gate6, 'floor');
  // The closet in the Hearing Room, behind a door that opens.
  const C = K.closet;
  c.walls(C.x0, C.wallY, C.wallX, C.wallY, 'brick');
  c.walls(C.wallX, C.wallY, C.wallX, C.y1, 'brick');
  c.rect(C.x0, C.y0, C.x1, C.y1, 'floor');
  c.opening(...K.recordsDoor, 'floor');
  // The four dials, in the garden's north wall.
  c.walls(K.garden.x0, K.dialY, K.garden.x1, K.dialY, 'brick');
  for (const d of K.dials) c.wall(d.x, K.dialY, `dial-${d.needle}`);
  c.opening(...K.gate7, 'floor');
  c.opening(...K.exit, 'floor');
  c.opening(...K.warp, 'cobble');

  // The Market.
  c.entity(sign('market-sign', K.marketSign, T('THE COMMONS MARKET. Share the world once. Exchange the differences. Rebuild only what is needed. Three households wait here, and everything the market needs to feed them is a token from the stall.', 'EL MERCADO COMÚN. Comparte el mundo una vez. Intercambia las diferencias. Reconstruye solo lo necesario. Aquí esperan tres hogares y todo lo que el mercado necesita para alimentarlos es una ficha del puesto.'), 'east'));
  c.entity({
    id: 'share-stall', kind: 'stall', sprite: 'desk', x: K.stall[0], y: K.stall[1], facing: 'south',
    script: [
      { when: flag('took-econ'), steps: [say([T('The stall hands out nothing. The tokens went where the money already was, and the three households are not on that road. The broker\'s offer has to go back.', 'El puesto no reparte nada. Las fichas fueron adonde ya estaba el dinero y los tres hogares no están en ese camino. La oferta del corredor tiene que volver.')])] },
      { when: flag('tokens-given'), steps: [say([T('The stall is empty. Three tokens went out, one for each household.', 'El puesto está vacío. Salieron tres fichas, una para cada hogar.')])] },
      { steps: [{ do: 'give', item: 'share-token', count: 3 }, { do: 'set', flag: 'tokens-given' }, say([T('"Three shares," says the stall, in Vigil\'s thin voice. "One for each household, and the same size for each. Nobody is asked what they have done to deserve breakfast." You take the three tokens.', '"Tres porciones", dice el puesto, con la voz fina de Vigil. "Una para cada hogar, y del mismo tamaño. A nadie se le pregunta qué ha hecho para merecer el desayuno." Tomas las tres fichas.')], VIGIL)] },
    ],
  });
  const thanks = [T('Mirela takes the token and, for the first time in a long while, sits down.', 'Mirela toma la ficha y, por primera vez en mucho tiempo, se sienta.'), T('Tavo turns the token over twice and laughs. "Is that all? Then everyone has it."', 'Tavo da vuelta a la ficha dos veces y se ríe. "¿Eso es todo? Entonces todos la tienen."'), T('Oksa presses the token to her chest, and says nothing, and that is enough.', 'Oksa aprieta la ficha contra el pecho y no dice nada, y eso basta.')];
  const names = [T('Mirela', 'Mirela'), T('Tavo', 'Tavo'), T('Oksa', 'Oksa')];
  K.homes.forEach((home, i) => c.entity(person(home.id, 'neighbor', home.at, 'south', [
    { when: flag(`fed-${home.id}`), steps: [say([T('The household is fed, and the door is open to the whole street.', 'El hogar está alimentado y su puerta está abierta a toda la calle.')], names[i])] },
    { when: has('share-token'), steps: [{ do: 'take', item: 'share-token' }, { do: 'set', flag: `fed-${home.id}` }, { do: 'add', flag: 'fed', amount: 1 }, say([thanks[i]], names[i])] },
    { steps: [say([T('A household with an empty table. A token from the stall would be a start.', 'Un hogar con la mesa vacía. Una ficha del puesto sería un comienzo.')], names[i])] },
  ])));
  c.entity({
    id: 'cistern', kind: 'cistern', sprite: 'desk', x: K.cistern[0], y: K.cistern[1], facing: 'south',
    script: [
      { when: flag('evidence-taken'), steps: [say([T('The cistern still leaks, a slow bright thread across the stones. The reading is in your pocket.', 'La cisterna aún gotea, un hilo brillante y lento sobre las piedras. La lectura está en tu bolsillo.')])] },
      { steps: [{ do: 'give', item: 'evidence-slip' }, { do: 'set', flag: 'evidence-taken' }, say([T('A gauge on the side of the cistern shows a steady loss, and the stones below are wet through. You write the reading on a slip: demonstrable harm, measured, with the place and the hour. A slip is not a verdict. It is where a fair hearing starts.', 'Un medidor en el costado de la cisterna muestra una pérdida constante y las piedras de abajo están empapadas. Anotas la lectura en una hoja: daño demostrable, medido, con el lugar y la hora. Una hoja no es un veredicto. Es donde empieza una audiencia justa.')])] },
    ],
  });
  c.entity(broker('broker-econ', K.brokerEcon, BROKER, {
    took: 'took-econ', place: [6, 9],
    offer: T('"Economy first," says a broker in a bright coat, jingling a purse. "Let the market run, and the rest will follow it. Take this purse and the market is color tonight." The stalls glow.', '"La economía primero", dice un corredor de abrigo brillante, haciendo sonar una bolsa. "Deja correr al mercado y lo demás lo seguirá. Toma esta bolsa y el mercado será de color esta noche." Los puestos brillan.'),
    cost: T('But a market with no floor under it feeds those who already have. The stall will hand out nothing. Speak to him again to put the purse back.', 'Pero un mercado sin suelo debajo alimenta a quien ya tiene. El puesto no repartirá nada. Háblale otra vez para devolver la bolsa.'),
    undo: T('You give the purse back. The stalls dim, and the stall at the head of the market waits for the three households.', 'Devuelves la bolsa. Los puestos se apagan y el puesto de la cabecera del mercado espera a los tres hogares.'),
  }));
  c.entity(gate('gate-5', K.gate5, T('The door of the Hearing Room is barred until the market has been fed.', 'La puerta de la Sala de Audiencias está atrancada hasta que el mercado haya comido.')));

  // The Hearing Room.
  c.entity({
    id: 'notice-board', kind: 'board', sprite: 'board', x: K.notice[0], y: K.notice[1], facing: 'south',
    script: [
      { when: cmp('process', '>=', 1), steps: [say([T('The notice is posted: the leak, the reading and the household it harms, in plain words, with the right to answer.', 'El aviso está fijado: la fuga, la lectura y el hogar al que daña, con palabras llanas y con derecho a responder.')])] },
      { when: has('evidence-slip'), steps: [{ do: 'take', item: 'evidence-slip' }, { do: 'set', flag: 'process', value: 1 }, say([T('You pin the slip to the board. The notice goes up for all to read, and the other side is told in the same breath. "This branch does one thing," says Vigil. "It looks at harm that can be shown, and it looks at it fairly. It does not run the market, and the market does not run it."', 'Fijas la hoja al tablero. El aviso se publica para que todos lo lean y la otra parte lo sabe en el mismo aliento. "Esta rama hace una sola cosa", dice Vigil. "Examina el daño que puede demostrarse, y lo examina con justicia. No dirige el mercado y el mercado no la dirige."')], VIGIL)] },
      { steps: [say([T('NOTICE BOARD. No case is heard without a notice, and no notice is posted without evidence. Bring a reading from the market.', 'TABLERO DE AVISOS. Ningún caso se oye sin aviso y ningún aviso se publica sin pruebas. Trae una lectura del mercado.')])] },
    ],
  });
  c.entity(person('clerk', 'neighbor', K.clerk, 'east', [{ steps: [say([T('The clerk keeps the record and nothing else. "I write down what is said. I do not decide what it means."', 'La escribana lleva el registro y nada más. "Anoto lo que se dice. No decido lo que significa."')], T('Clerk', 'Escribana'))] }]));
  c.entity({
    id: 'bench', kind: 'bench', sprite: 'desk', x: K.bench[0], y: K.bench[1], facing: 'south',
    script: [
      { when: flag('took-central'), steps: [say([T('The bench is empty, and the same hand that runs the market sits behind it. A branch that answers to the thing it judges cannot hear a case. The broker\'s offer has to go back.', 'El estrado está vacío y la misma mano que dirige el mercado se sienta detrás. Una rama que responde a lo que juzga no puede oír un caso. La oferta del corredor tiene que volver.')])] },
      {
        when: cmp('process', '==', 1),
        steps: [
          { do: 'look-at', entity: 'bench' },
          say([T('Both sides speak, each in turn. The owner of the cistern says it was never his to mend; the household beneath it says the floor is wet to the doorstep. The clerk writes down every word.', 'Ambas partes hablan, cada una a su turno. El dueño de la cisterna dice que nunca le tocó repararla; el hogar de abajo dice que el suelo está mojado hasta el umbral. La escribana anota cada palabra.')]),
          { do: 'fade', to: 'black', seconds: 0.6 },
          { do: 'wait', seconds: 0.5 },
          { do: 'set', flag: 'process', value: 2 },
          { do: 'walk-to', entity: 'clerk', x: K.clerkTo[0], y: K.clerkTo[1], speed: 2 },
          { do: 'fade', to: 'clear', seconds: 0.8 },
          say([T('The finding is read aloud: the harm is shown, the cistern is to be mended by those who can, and the household is to be made whole. Either side may ask the appeal desk to look again.', 'Se lee el fallo en voz alta: el daño está demostrado, la cisterna debe repararla quien pueda y el hogar debe quedar resarcido. Cualquiera de las partes puede pedir a la mesa de apelaciones que lo revise.')]),
          { do: 'look-at' },
        ],
      },
      { when: cmp('process', '>=', 2), steps: [say([T('The finding is entered in the record, where anyone may read it.', 'El fallo queda anotado en el registro, donde cualquiera puede leerlo.')])] },
      { steps: [say([T('THE BENCH. Nothing is heard here until a notice has been posted.', 'EL ESTRADO. Aquí no se oye nada hasta que se haya fijado un aviso.')])] },
    ],
  });
  c.entity({
    id: 'appeal-desk', kind: 'desk', sprite: 'desk', x: K.appeal[0], y: K.appeal[1], facing: 'west',
    script: [
      { when: flag('took-central'), steps: [say([T('There is nobody at the appeal desk who is not also at the bench. Without another pair of eyes there is no review. The broker\'s offer has to go back.', 'No hay nadie en la mesa de apelaciones que no esté también en el estrado. Sin otro par de ojos no hay revisión. La oferta del corredor tiene que volver.')])] },
      { when: cmp('process', '>=', 3), steps: [say([T('The review is closed. The finding stands, and the way to ask again is still open.', 'La revisión está cerrada. El fallo se mantiene y el camino para volver a pedirla sigue abierto.')])] },
      { when: cmp('process', '==', 2), steps: [{ do: 'set', flag: 'process', value: 3 }, say([T('A second pair of eyes goes over the record, line by line, and finds the finding fair. "Harm that can be shown," says Vigil, "handled with notice, a hearing and a review, apart from everything else that is going on. That is the whole of it."', 'Otro par de ojos repasa el registro, línea a línea, y encuentra justo el fallo. "Daño que puede demostrarse", dice Vigil, "tratado con aviso, audiencia y revisión, aparte de todo lo demás que ocurre. Eso es todo."')], VIGIL)] },
      { steps: [say([T('THE APPEAL DESK. A review needs a finding to review.', 'LA MESA DE APELACIONES. Una revisión necesita un fallo que revisar.')])] },
    ],
  });
  c.entity({ id: 'records-door', kind: 'door', sprite: 'door', x: K.recordsDoor[0], y: K.recordsDoor[1], facing: 'south', opens: true });
  c.entity(sign('records-sign', K.recordsSign, T('THE OPEN RECORD. Every finding the branch has made is kept here, where anyone may read it, and none of them is kept in the market.', 'EL REGISTRO ABIERTO. Todos los fallos que ha dictado la rama se guardan aquí, donde cualquiera puede leerlos, y ninguno se guarda en el mercado.'), 'south'));
  c.entity(broker('broker-central', K.brokerCentral, BROKER, {
    took: 'took-central', place: [18, 9],
    offer: T('"Centralized control," says a broker in a bright coat, sliding a ring of keys across the bench. "One hand to run the market and judge it, and no more delay. Take the keys and the hall is color at once." The hall glows.', '"Control centralizado", dice un corredor de abrigo brillante, deslizando un llavero por el estrado. "Una sola mano para dirigir el mercado y juzgarlo, y ninguna demora más. Toma las llaves y la sala será de color al instante." La sala se enciende.'),
    cost: T('But a hand that holds every key cannot be reviewed by anyone. The bench and the appeal desk will not sit. Speak to him again to put the keys back.', 'Pero una mano que tiene todas las llaves no puede ser revisada por nadie. El estrado y la mesa de apelaciones no se reúnen. Háblale otra vez para devolver las llaves.'),
    undo: T('You give the keys back. The broker shrugs, and the hall settles to its own light.', 'Devuelves las llaves. El corredor se encoge de hombros y la sala vuelve a su propia luz.'),
  }));
  c.entity(gate('gate-6', K.gate6, T('The garden door is barred until the case has been heard and reviewed.', 'La puerta del jardín está atrancada hasta que el caso se haya oído y revisado.')));

  // The Gauge Garden.
  c.entity(sign('garden-sign', K.gardenSign, T('THE GAUGE GARDEN. Four gauges: safety, rights, ecological integrity and capacity. Each lever has three places, LESS, AS IS and MORE. Read each gauge: a needle that is too low wants MORE, one that is too high wants LESS, and one that is just right wants AS IS. Set every lever, then press the seal.', 'EL JARDÍN DE MEDIDORES. Cuatro medidores: seguridad, derechos, integridad ecológica y capacidad. Cada palanca tiene tres posiciones, MENOS, TAL CUAL y MÁS. Lee cada medidor: una aguja demasiado baja pide MÁS, una demasiado alta pide MENOS y una justa pide TAL CUAL. Coloca cada palanca y pulsa el sello.'), 'east'));
  const clicks = [T('The lever clicks to LESS.', 'La palanca se coloca en MENOS.'), T('The lever clicks to AS IS.', 'La palanca se coloca en TAL CUAL.'), T('The lever clicks to MORE.', 'La palanca se coloca en MÁS.')];
  K.dials.forEach(d => c.entity({
    id: `lever-${d.id}`, kind: 'lever', sprite: 'lever', x: d.x, y: K.leverY, facing: 'south',
    script: [
      { when: flag('verified'), steps: [say([T('The lever is sealed where it stands.', 'La palanca está sellada donde está.')])] },
      ...[0, 1, 2, 3].map(from => ({ when: cmp(`lever-${d.id}`, '==', from), steps: [{ do: 'set', flag: `lever-${d.id}`, value: from === 3 ? 1 : from + 1 }, say([clicks[from === 3 ? 0 : from]])] })),
    ],
  }));
  c.entity({
    id: 'seal', kind: 'plaque', sprite: 'plate', x: K.seal[0], y: K.seal[1], facing: 'south',
    script: [
      { when: flag('verified'), steps: [say([T('The seal holds: safety, rights, ecological integrity and capacity, each just right, as far as four gauges can say.', 'El sello se mantiene: seguridad, derechos, integridad ecológica y capacidad, cada una justa, hasta donde cuatro medidores pueden decirlo.')])] },
      { when: { all: K.dials.map(d => cmp(`lever-${d.id}`, '==', d.lever)) }, steps: [{ do: 'set', flag: 'verified' }, say([T('The four levers match the four gauges, and the seal sets. "Four checks, none of them a proof," says Vigil. "Check again tomorrow, and the day after."', 'Las cuatro palancas coinciden con los cuatro medidores y el sello se fija. "Cuatro comprobaciones, ninguna una prueba", dice Vigil. "Comprueba otra vez mañana y pasado."')], VIGIL)] },
      { steps: [say([T('The seal will not set: at least one lever disagrees with its gauge.', 'El sello no se fija: al menos una palanca discrepa de su medidor.')])] },
    ],
  });
  c.entity(gate('gate-7', K.gate7, T('The garden gate is barred until every gauge has been checked.', 'La puerta del jardín está atrancada hasta que cada medidor se haya comprobado.')));
  c.warp(...K.warp, { map: 'works', x: WORKS.exit[0] - 1, y: WORKS.exit[1], facing: 'west' });
  c.warp(...K.exit, { map: 'crossing', x: CROSSING.arrival[0], y: CROSSING.arrival[1], facing: 'east' });
  return c;
}

// ---- The Crossing --------------------------------------------------------------------------------------------------

function crossing() {
  const X = CROSSING;
  const c = new Canvas('crossing', X.width, X.height, [
    { name: T('Footbridge', 'Pasarela'), hue: 195, order: { mode: 'both' }, mist: { hue: 195, strength: 0.1 }, music: BRIDGE_MUSIC, sky: { top: [0.12, 0.2, 0.42], horizon: [0.62, 0.7, 0.86] } },
    { name: T('Morning Hill', 'Colina de la Mañana'), hue: 25, order: { mode: 'clockwise' }, mist: { hue: 25, strength: 0.08 }, music: MORNING_MUSIC, sky: { top: [0.38, 0.5, 0.82], horizon: [1, 0.82, 0.56] } },
  ]);
  c.rect(0, 0, c.width - 1, c.height - 1, 'lane');
  c.region(0, 0, 17, c.height - 1, 0);
  c.region(18, 0, c.width - 1, c.height - 1, 1);
  c.rect(12, 1, 16, 16, 'grass');
  c.rect(18, 1, 28, 16, 'grass');
  c.rect(19, 10, 28, 10, 'lane');
  c.rect(X.canal.x0, 1, X.canal.x1, 16, 'canal');
  c.rect(X.canal.x0, X.bridgeY, X.canal.x1, X.bridgeY, 'deck');
  c.rect(X.canal.x0 - 1, X.bridgeY, X.canal.x1 + 1, X.bridgeY, 'deck');
  c.rect(1, X.bridgeY, 7, X.bridgeY, 'cobble');
  c.rect(12, X.bridgeY, 16, X.bridgeY, 'cobble');
  c.border();
  // The wall of masts behind the rail, on the west bank.
  c.walls(1, 1, 7, 2, 'brick');
  const mast = { 1: 'mast-i', 2: 'mast-ii', 3: 'mast-iii' };
  for (const k of X.kin) c.wall(k.x, X.mastY, mast[k.pips], 8);
  c.walls(1, X.railY, 7, X.railY, 'rail', 3);
  c.walls(17, 1, 17, 16, 'brick');
  c.opening(...X.gate8, 'cobble');
  // The deck stands half a tile above the banks; the hill climbs a level a column.
  c.level(X.canal.x0, X.bridgeY, X.canal.x1, X.bridgeY, X.bridgeLevel);
  for (let x = X.hill.x0; x <= X.hill.x1; x++) c.level(x, 1, x, 16, Math.min(8, x - 17));
  c.opening(...X.warp, 'cobble');
  c.wall(...X.farLamp, 'beacon');
  c.wall(...X.summit, 'beacon');

  // Reading the sign lights the three masts to the Mono stage: the sight of the ground cannot reach them over the rail, so their pips could not be read otherwise.
  c.entity({
    id: 'bank-sign', kind: 'sign', sprite: 'board', x: X.bankSign[0], y: X.bankSign[1], facing: 'east',
    script: [{
      steps: [
        say([T('THE FOOTBRIDGE. Nobody is left behind, and nobody goes first because they shout loudest. Each household stands below its mast, and the pips on the mast say when it crosses: the household with one pip first. The masts are tall, and the rail is low. Look from behind.', 'LA PASARELA. Nadie se queda atrás y nadie pasa primero por gritar más fuerte. Cada hogar está bajo su mástil y los puntos del mástil dicen cuándo cruza: primero el hogar con un punto. Los mástiles son altos y la barandilla es baja. Mira desde atrás.'), T('As you read, the three masts behind the rail catch a little light.', 'Mientras lees, los tres mástiles detrás de la barandilla captan un poco de luz.')]),
        ...X.kin.map(k => ({ do: 'deed', kind: 'glimpse', place: { x: k.x, y: X.mastY }, radius: 2, amount: 0.8 })),
      ],
    }],
  });
  const kinName = { 'kin-a': T('Ilse', 'Ilse'), 'kin-b': T('Bram', 'Bram'), 'kin-c': T('Neru', 'Neru') };
  for (const k of X.kin) {
    const [fx, fy] = X.places[k.id];
    c.entity(person(k.id, 'neighbor', [k.x, X.kinY], 'south', [
      { when: cmp('crossed', '>=', k.pips), steps: [say([T('Safe on the far bank, and glad of it.', 'A salvo en la otra orilla, y contento.')], kinName[k.id])] },
      {
        when: cmp('crossed', '==', k.pips - 1),
        steps: [
          say([T('Ready? Take my hand as far as the bridge.', '¿Listos? Dame la mano hasta el puente.')], kinName[k.id]),
          { do: 'walk-to', entity: k.id, x: k.x, y: X.bridgeY, speed: 3 },
          { do: 'walk-to', entity: k.id, x: 13, y: X.bridgeY, speed: 3 },
          ...(fx === 13 ? [] : [{ do: 'walk-to', entity: k.id, x: fx, y: X.bridgeY, speed: 3 }]),
          { do: 'walk-to', entity: k.id, x: fx, y: fy, speed: 3 },
          { do: 'set', flag: 'crossed', value: k.pips },
          say([T('One more household across the water.', 'Un hogar más al otro lado del agua.')]),
        ],
      },
      { steps: [say([T('Not yet. Somebody here needs the bridge sooner than I do.', 'Todavía no. Alguien de aquí necesita el puente antes que yo.')], kinName[k.id])] },
    ]));
  }
  c.entity(gate('gate-8', X.gate8, T('The east gate is barred until everyone is across.', 'La puerta del este está atrancada hasta que todos hayan cruzado.')));
  c.entity(sign('hill-sign', X.hillSign, T('THE MORNING HILL. The last lamp is at the top, and beside it the open ledger. A world is never finished; it is kept up. Climb, light it, and write the next line.', 'LA COLINA DE LA MAÑANA. La última lámpara está arriba y a su lado el libro abierto. Un mundo nunca se acaba; se mantiene. Sube, enciéndela y escribe la siguiente línea.'), 'east'));
  c.entity({ id: 'ledger', kind: 'ledger', sprite: 'desk', x: X.ledger[0], y: X.ledger[1], facing: 'west', interact: { text: T('An open ledger, and a pen. Its pages are blank from here on. Nothing in it says the night is over; only that you may begin the next line.', 'Un libro abierto y una pluma. Sus páginas están en blanco de aquí en adelante. Nada en él dice que la noche haya terminado; solo que puedes empezar la siguiente línea.') } });
  c.warp(...X.warp, { map: 'commons', x: COMMONS.exit[0] - 1, y: COMMONS.exit[1], facing: 'west' });
  return c;
}

/** The four maps by name. */
export function buildMaps() {
  return { quarter: quarter(), works: works(), commons: commons(), crossing: crossing() };
}
