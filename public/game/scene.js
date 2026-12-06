const fox = [
  "..o........o..","..oo......oo..","..oao....oao..","..oaaooooaao..",
  "..ooaaaaaaoo..",".oaaaaaaaaaao.","oawwkaaaakwwao","oawwwaaaawwwao",
  ".oawwwkwwwao..","..oowwwwwoo...","...ogggggo....","..ogagggago...",
  "..ogaaggago...","...ogggggo....","...okk.kk....."
];
const otter = [
  "...oo....oo...","..obbo..obbo..","..obboooobbo..",".obbbbbbbbbbo.",
  ".obbbbbbbbbbo.","obbbkbbbbkbbbo","obbeeeeeeeeebo",
  ".obeeeekeeebo.","..oeeeeeeeeo..","...ooeeeeoo...","...ottttto....",
  "..obttttttbo..","..obtttttbo...","...ottttto....","...okk.kk....."
];
const hare = [
  "...oo....oo...","...oho..oho...","...ohh..hho...","...ohh..hho...",
  "...ohhoohhho..","..oohhhhhoo...",".ohhhhhhhhho..",".ohhkhhhkhho..",
  ".ohhhkkhhhho..","..oohhhhhoo...","...olclllo....","..ohlclllho...",
  "..ohlllllho...","...ollllo.....","...okk.kk....."
];
const cat = [
  "..o........o..","..oo......oo..","..opoooooopo..","..ommmmmmmmo..",
  ".ommmmmmmmmmo.",".omkmmmmmmkmo.",".ompmmkkmmpmo.",
  "..owwwmmwwwo..","...oowwwwoo...","...ouuuuuo....",
  "..omuucuumoo..","..omuuuuumomo.","...ouuuuooomo.","...ouuuuuooo..",
  "...okk.kk....."
];
const panda = [
  "..oo......oo..",".okko....okko.",".okooooooooo.",
  ".oohhhhhhhhoo.","..ohhhhhhhho..",".ohkkhhhhkkho.",
  ".ohkkhhhhkkho.",".ohhhhkkhhhho.","..ohhhhhhhho..",
  "...oooooooo...","..oghhqhhggo..","..okhggghkko..",
  "...oggggggo...","...okkkkkko...","...okk.kk....."
];
const owl = [
  "....o....o....","...oqo..oqo...","..oqqoooqqqo..",".oqqqqqqqqqqo.",
  ".oqhhqhhqhqo..",".oqhkhhhkhqo..",".oqhhhchhhqo.",
  "..oqhhchhqo...","...oqqqqqo....","..oqpppppqo...",
  "..oqppqppqo...","..oqpppppqo...","...opppppo....",
  "...oqq.qqo....","...occ.cc....."
];
const colors = {
  o:"#353c2f", a:"#d97543", w:"#fff0c9", k:"#2d3026", g:"#668557",
  b:"#956847", e:"#ead0a3", t:"#428e88", h:"#fff1d6", l:"#8075a4", c:"#e9b867",
  m:"#a493ae", p:"#db8b80", q:"#d6a763", u:"#527e9b"
};
const sprites = { fox, otter, hare, cat, panda, owl };

export function drawPortrait(canvas, avatar) {
  const ctx = canvas.getContext("2d");
  (sprites[avatar] ?? hare).forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (!colors[pixel]) return;
      ctx.fillStyle = colors[pixel];
      ctx.fillRect(x * 2, y * 2 + 1, 2, 2);
    });
  });
}

export function createScene(canvas) {
  const ctx = canvas.getContext("2d");
  const tile = 16;

  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function plant(x, y, color) {
    rect(x + 1, y + 14, 13, 3, "#9e8158");
    rect(x + 3, y + 8, 9, 7, "#9c6242");
    rect(x + 4, y + 8, 6, 5, "#cb9060");
    rect(x + 6, y + 4, 2, 6, "#455944");
    rect(x + 2, y + 3, 7, 4, color);
    rect(x + 6, y, 6, 5, color);
    rect(x + 9, y + 5, 5, 3, "#537453");
  }

  function windowFrame(x, width) {
    rect(x, 4, width, 20, "#566852");
    rect(x + 2, 6, width - 4, 15, "#afc6bc");
    rect(x + 2, 14, width - 4, 7, "#7c9d91");
    rect(x + 6, 8, 10, 2, "#e4ead1");
    rect(x + width - 15, 10, 9, 2, "#e4ead1");
    rect(x + Math.floor(width / 2), 6, 2, 15, "#e4ddba");
    rect(x - 2, 22, width + 4, 3, "#ede0b9");
  }

  function table(x, y, width) {
    rect(x + 2, y + 11, width + 1, 13, "#ae8e61");
    rect(x, y, width, 17, "#754f36");
    rect(x + 2, y + 2, width - 4, 10, "#bf8c57");
    rect(x + 2, y + 3, width - 4, 2, "#dbad76");
    rect(x + 3, y + 17, 4, 4, "#754f36");
    rect(x + width - 7, y + 17, 4, 4, "#754f36");
  }

  function monitor(x, y, color) {
    rect(x, y, 19, 12, "#363d36");
    rect(x + 2, y + 2, 15, 8, color);
    rect(x + 4, y + 4, 6, 1, "#f4efd6");
    rect(x + 4, y + 6, 10, 1, "#f4efd6");
    rect(x + 8, y + 12, 3, 3, "#363d36");
    rect(x + 5, y + 15, 9, 1, "#363d36");
  }

  function character(sprite, pos, highlight) {
    const x = pos.x * tile + 8;
    const y = (pos.y + 1) * tile - 1;
    rect(x - 11, y - 2, 22, 4, "#8b745660");
    if (highlight) {
      rect(x - 12, y + 1, 24, 2, "#f8ebaf");
      rect(x - 7, y + 3, 14, 1, "#f8ebaf");
    }
    sprite.forEach((row, dy) => {
      [...row].forEach((pixel, dx) => {
        if (colors[pixel]) rect(x - 14 + dx * 2, y - 29 + dy * 2, 2, 2, colors[pixel]);
      });
    });
  }

  function draw(player, stops, avatar, venue) {
    rect(0, 0, 320, 192, "#d8b989");
    for (let y = 28; y < 192; y += 8) {
      rect(0, y, 320, 1, "#c9a775");
      for (let x = (y % 16 ? 14 : 0); x < 320; x += 27) {
        rect(x, y, 1, 8, "#c9a775");
        rect(x + 3, y + 3, 7, 1, "#e5c799");
      }
    }
    rect(0, 0, 320, 29, "#b7baa0");
    rect(0, 26, 320, 4, "#6e775e");
    rect(0, 30, 320, 3, "#a0a385");
    windowFrame(16, 67);
    windowFrame(230, 70);
    rect(130, 4, 60, 19, "#746244");
    rect(132, 6, 56, 15, "#efe1ad");
    rect(139, 10, 38, 2, "#858c65");
    rect(139, 15, 28, 2, "#a9a071");
    rect(171, 14, 9, 4, "#d39256");
    rect(19, 32, 5, 15, "#8f966b");
    rect(295, 31, 6, 18, "#8f966b");
    plant(5, 34, "#6e8f5d");
    plant(297, 33, "#7a9862");

    rect(90, 102, 142, 66, "#7d8869");
    rect(93, 105, 136, 60, "#a9a67d");
    for (let x = 98; x < 224; x += 8) {
      rect(x, 109, 4, 2, "#c3ba8d");
      rect(x, 160, 4, 2, "#c3ba8d");
    }
    rect(102, 116, 118, 1, "#c3ba8d");
    rect(102, 154, 118, 1, "#c3ba8d");

    table(19, 51, 54);
    rect(25, 52, 13, 9, "#e1c991");
    rect(28, 54, 7, 1, "#917a54");
    rect(46, 52, 8, 8, "#f2e6bb");
    rect(48, 53, 4, 4, "#a56842");

    table(119, 58, 65);
    monitor(141, 48, "#79a89b");
    rect(143, 66, 18, 3, "#e8ddbb");
    rect(125, 62, 9, 6, "#efe9c8");
    rect(167, 60, 7, 6, "#c3724a");

    table(213, 54, 69);
    monitor(244, 44, "#b795ae");
    rect(219, 58, 13, 7, "#ece2bf");
    rect(222, 59, 7, 4, "#7e9b6e");
    rect(269, 57, 7, 9, "#e1c784");

    rect(5, 133, 40, 25, "#715e47");
    rect(6, 135, 38, 19, "#85946f");
    rect(8, 137, 15, 14, "#9aa883");
    rect(25, 137, 15, 14, "#9aa883");
    rect(7, 152, 36, 3, "#6f805e");
    plant(24, 157, "#73935a");

    rect(278, 130, 35, 30, "#796344");
    rect(280, 132, 31, 24, "#b8915e");
    rect(282, 143, 27, 2, "#755c43");
    rect(284, 133, 5, 9, "#6c8b77");
    rect(290, 135, 4, 7, "#a35e54");
    rect(296, 132, 4, 10, "#e2c77c");
    rect(285, 149, 8, 5, "#d9c886");
    plant(299, 158, "#8a9a60");

    rect(0, 188, 320, 4, "#6f7358");
    rect(140, 182, 40, 10, "#7a8265");
    rect(146, 182, 28, 4, "#9ca483");

    if (venue === "event") {
      rect(0, 0, 320, 33, "#617588");
      rect(0, 26, 320, 4, "#364d65");
      rect(30, 5, 62, 16, "#e3e2ca");
      rect(34, 8, 54, 10, "#567e86");
      rect(40, 12, 33, 2, "#f8edd2");
      rect(113, 5, 94, 17, "#b36d4f");
      rect(120, 10, 80, 7, "#e6b973");
      rect(230, 5, 61, 16, "#e3e2ca");
      rect(234, 8, 53, 10, "#6a8a72");
      rect(241, 12, 34, 2, "#f8edd2");
      rect(91, 102, 141, 66, "#6c8c87");
      rect(96, 108, 131, 54, "#83a29a");
      for (let x = 102; x < 223; x += 8) {
        rect(x, 112, 4, 2, "#b6c1a0");
        rect(x, 156, 4, 2, "#b6c1a0");
      }
      rect(128, 62, 22, 8, "#ece5bb");
      rect(130, 63, 5, 5, "#6c8e7b");
      rect(137, 63, 4, 5, "#bf795c");
      rect(143, 63, 5, 5, "#b49863");
    }

    const actors = [
      { sprite: fox, spot: stops.lead, you: false },
      { sprite: otter, spot: stops.design, you: false },
      { sprite: panda, spot: stops.crew, you: false },
      { sprite: sprites[avatar] ?? hare, spot: player, you: true }
    ];
    actors.sort((a, b) => a.spot.y - b.spot.y);
    for (const actor of actors) character(actor.sprite, actor.spot, actor.you);
  }

  return draw;
}
