// Toward Nyxaroth's lair: volcano slopes, bridge over the lava, crater

const ROAD_TO_NYXAROTH = (() => {
  const {
    disc,
    layer,
    RC,
    PG,
    nightSky,
    moon,
    cloud,
    X0,
    X1,
    int,
    field,
    trail,
    dim,
    T_BONE,
    rep,
    K,
    bareP,
    rock,
    WIDE,
    patches,
    T_IRON,
    skullP,
    T_RED,
    T_GOLD,
    T_BARK,
    ribs,
  } = SceneKit;

  const T_LAVA = ['#5e1010', '#b0341a', '#f0802a', '#ffd834'];

  const EN = ['#160c14', '#26121a', '#3c1a1e', '#582620', '#6a4a48', '#a08078'];

  const T_HORN = ['#2a1c18', '#4e3a30', '#76604c', '#a89478'];

  /** Polyline in a bright colour: dark edge, orange body, yellow core */
  function stream(p, pts, w) {
    for (const [col, k] of [
      ['#8a2414', 1],
      ['#e8641e', 0.6],
      ['#ffc040', 0.22],
    ])
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]];
        p.limb(
          a[0],
          a[1],
          Math.max(0.6, (a[2] ?? w) * k),
          b[0],
          b[1],
          Math.max(0.6, (b[2] ?? w) * k),
          [col],
          false,
        );
      }
  }

  /** Faceted rock spire: side in light, side in shadow, cracks and ledges */
  function crag(p, r, x, base, w, h, c, lit = true) {
    const top = [x - w * 0.12 + int(r, -4, 4), base - h];
    const L = [
      [x - w, base],
      [x - w * 0.72, base - h * 0.34],
      [x - w * 0.46, base - h * 0.45],
      [x - w * 0.4, base - h * 0.76],
      top,
    ];
    const R = [
      [x + w * 0.12, base - h * 0.82],
      [x + w * 0.42, base - h * 0.68],
      [x + w * 0.5, base - h * 0.38],
      [x + w * 0.82, base - h * 0.24],
      [x + w, base],
    ];
    PG(p, [...L, ...R], [c[1]]);
    PG(
      p,
      [...L, [x - w * 0.08, base - h * 0.6], [x - w * 0.2, base - h * 0.3], [x - w * 0.12, base]],
      [lit ? c[2] : c[1]],
    );
    PG(p, [top, ...R, [x + w * 0.22, base], [x + w * 0.3, base - h * 0.42], [x, base - h * 0.62]], [c[0]]);
    p.line(x - w * 0.6, base - h * 0.28, x - w * 0.3, base - h * 0.34, c[0]);
    p.line(x - w * 0.34, base - h * 0.7, x - w * 0.16, base - h * 0.56, c[0]);
    p.line(x - w * 0.16, base - h * 0.56, x - w * 0.22, base - h * 0.4, c[0]);
    p.line(x + w * 0.2, base - h * 0.2, x + w * 0.5, base - h * 0.16, c[1]);
    p.line(top[0], top[1] + 1, x - w * 0.4, base - h * 0.76, c[3]);
  }

  /** Dragon skull in profile, snout to the left (dir = 1) or to the right (-1) */
  function dragonSkull(p, x, y, s, B, dir = 1) {
    const X = (a) => x + a * s * dir,
      Y = (b) => y + b * s;
    const P = (pts, c = B) =>
      PG(
        p,
        pts.map(([a, b]) => [X(a), Y(b)]),
        c,
      );
    // horns swept back
    p.limb(X(12), Y(-20), 3.6 * s, X(26), Y(-30), 2.4 * s, T_HORN);
    p.limb(X(26), Y(-30), 2.4 * s, X(39), Y(-29), 0.7 * s, T_HORN);
    p.limb(X(16), Y(-12), 2.8 * s, X(33), Y(-16), 0.7 * s, T_HORN);
    // open jaw
    P([
      [-28, -3],
      [-20, -5],
      [4, -6],
      [16, -10],
      [20, -4],
      [8, 1],
      [-22, 1],
    ]);
    for (const a of [-25, -19, -13, -7])
      P(
        [
          [a - 2, -4],
          [a, -10],
          [a + 2, -4],
        ],
        [B[2], B[3], B[3]],
      );
    // skull and snout
    P([
      [-32, -12],
      [-30, -18],
      [-22, -20],
      [-10, -19],
      [-4, -26],
      [6, -28],
      [16, -23],
      [20, -14],
      [14, -8],
      [2, -9],
      [-30, -9],
    ]);
    for (const a of [-27, -20, -14, -8, -2])
      P(
        [
          [a - 2, -10],
          [a, -4 + (a === -27 ? 2 : 0)],
          [a + 2, -10],
        ],
        [B[2], B[3], B[3]],
      );
    P(
      [
        [-4, -22],
        [4, -23],
        [7, -18],
        [1, -15],
        [-5, -17],
      ],
      ['#0c0608'],
    );
    p.dot(X(1), Y(-19), '#8a2414', 2 * s);
    P(
      [
        [10, -18],
        [15, -16],
        [12, -12],
      ],
      ['#0c0608'],
    );
    p.dot(X(-27), Y(-16), '#0c0608', 3 * s);
    p.line(X(-12), Y(-18), X(-7), Y(-12), B[0]);
    p.line(X(-30), Y(-12), X(-6), Y(-11), B[1]);
  }

  /** The whole skeleton: neck, ribs, wing and tail */
  function dragonBones(p, x, y, B) {
    // broken wing
    const elbow = [x + 70, y - 58];
    p.limb(x + 52, y - 20, 2.6, ...elbow, 2, B);
    for (const [a, b] of [
      [100, -44],
      [104, -24],
      [96, -8],
    ]) {
      p.limb(...elbow, 1.6, x + a, y + b - 4, 1.1, B);
      p.limb(x + a, y + b - 4, 1.1, x + a + 8, y + b + 10, 0.6, B);
    }
    p.ball(...elbow, 3, 3, B);
    // spine and ribs
    let prev = [x + 12, y - 12];
    for (let i = 1; i <= 15; i++) {
      const a = x + 12 + i * 7,
        b = y - 12 - Math.sin((i / 15) * Math.PI) * 16 + Math.max(0, i - 10) * 2.4;
      p.limb(...prev, 2.2, a, b, 2, B);
      p.limb(a, b - 1, 1.3, a + 2, b - 7 + Math.max(0, i - 9), 0.6, B);
      p.ball(a, b, 2.6, 2.6, B);
      if (i > 2 && i < 11) {
        const h = y - b;
        p.limb(a, b + 1, 1.6, a - 8, b + h * 0.5, 1.3, B);
        p.limb(a - 8, b + h * 0.5, 1.3, a - 3, y, 0.7, B);
      }
      prev = [a, b];
    }
    p.limb(...prev, 1.6, x + 132, y - 1, 0.6, B);
    dragonSkull(p, x, y, 0.95, B);
  }

  /** Nyxaroth's volcano: the goal. h high, with ribbed flanks, the flows and the smoke */
  function volcano(p, r, x, base, h) {
    const C = ['#150a10', '#261419', '#3a1e22', '#57302c'];
    const Y = (k) => base - h * k;
    const edge = [
      [-1.3, 0],
      [-0.92, 0.16],
      [-0.72, 0.36],
      [-0.5, 0.55],
      [-0.36, 0.78],
      [-0.24, 1],
      [-0.12, 0.93],
      [0, 0.96],
      [0.1, 0.92],
      [0.25, 1.01],
      [0.36, 0.8],
      [0.55, 0.56],
      [0.7, 0.34],
      [0.98, 0.2],
      [1.3, 0],
    ];
    PG(
      p,
      edge.map(([a, b]) => [x + a * h, Y(b)]),
      [C[1]],
    );
    // ribs: each with the flank lit on the left and the shadow on the right
    for (const [a, top, w] of [
      [-0.66, 0.4, 0.3],
      [-0.28, 0.82, 0.34],
      [0.16, 0.86, 0.3],
      [0.52, 0.56, 0.32],
      [-0.98, 0.14, 0.22],
      [0.9, 0.2, 0.24],
    ]) {
      PG(
        p,
        [
          [x + a * h, Y(top)],
          [x + (a - w) * h, Y(0)],
          [x + (a - w * 0.3) * h, Y(0)],
          [x + (a - w * 0.12) * h, Y(top * 0.55)],
        ],
        [C[2]],
      );
      PG(
        p,
        [
          [x + a * h, Y(top)],
          [x + (a + w * 0.7) * h, Y(0)],
          [x + (a + w * 0.25) * h, Y(0)],
          [x + (a + 0.02) * h, Y(top * 0.6)],
        ],
        [C[0]],
      );
      p.line(x + a * h, Y(top), x + (a - w * 0.55) * h, Y(top * 0.45), C[3]);
    }
    // layers and ledges of cooled flow
    for (let i = 0; i < 70; i++) {
      const k = 0.08 + r() * 0.74,
        a = (r() * 2 - 1) * (1.14 - k),
        l = int(r, 5, 13),
        y = Y(k);
      p.line(x + a * h - l / 2, y + 2, x + a * h, y, C[0]);
      p.line(x + a * h, y, x + a * h + l / 2, y + 3, C[0]);
      if (i % 3 === 0) p.line(x + a * h - l / 2, y + 1, x + a * h, y - 1, C[3]);
    }
    for (let i = 0; i < 16; i++)
      rock(p, x + (r() * 2.4 - 1.2) * h, base - int(r, 0, 9), int(r, 12, 26), int(r, 8, 16), C.slice(1));
    // the back wall of the crater, lit from inside
    PG(
      p,
      [
        [x - 46, Y(1) + 1],
        [x - 28, 121],
        [x - 8, 123],
        [x + 14, 119],
        [x + 30, 123],
        [x + 48, Y(1.01) + 1],
        [x + 40, 134],
        [x - 38, 134],
      ],
      [C[2]],
    );
    PG(
      p,
      [
        [x - 40, 126],
        [x - 22, 124],
        [x - 4, 127],
        [x + 18, 123],
        [x + 42, 123],
        [x + 36, 134],
        [x - 34, 134],
      ],
      ['#8a2e14'],
    );
  }

  /** Smooth curve (Catmull-Rom) through the points [x, y, half width], in steps of about one and a half units */
  function curve(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, c, d] = [
        pts[Math.max(0, i - 1)],
        pts[i],
        pts[i + 1],
        pts[Math.min(pts.length - 1, i + 2)],
      ];
      const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.5);
      for (let j = 0; j < n; j++) {
        const t = j / n;
        out.push(
          [0, 1, 2].map(
            (k) =>
              0.5 *
              (2 * b[k] +
                (c[k] - a[k]) * t +
                (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
                (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
          ),
        );
      }
    }
    return out;
  }

  /** The flows of wave 22: from the mouth to the foot of the mountain, wider and wider, with the pools at the bottom */
  const FLOWS = [
    [
      [81, 130, 6],
      [83, 139, 3.8],
      [89, 148, 3],
      [99, 161, 3],
      [97, 182, 3.4],
      [77, 204, 3.6],
      [68, 230, 4],
      [50, 256, 4.4],
      [44, 284, 5],
      [26, 308, 7],
    ],
    [
      [76, 207, 2.4],
      [91, 228, 2.4],
      [87, 258, 2.8],
      [101, 286, 3.4],
      [97, 312, 6],
    ],
    [
      [114, 130, 6],
      [115, 140, 3.8],
      [116, 150, 3],
      [121, 167, 3],
      [139, 192, 3.2],
      [144, 222, 3.4],
      [156, 254, 4],
      [170, 282, 4.6],
      [172, 312, 7],
    ],
    [
      [141, 197, 2],
      [161, 214, 2.2],
      [176, 236, 1.8],
      [183, 256, 2.6],
    ],
  ].map(curve);

  /** The front lip: three rock spurs covering the lake and leaving two notches, where the lava overflows */
  function frontLip(p) {
    const R = ['#1c0e14', '#2c161c', '#4a2426'],
      hot = '#e8641e';
    for (const [rock, edge] of [
      [
        [
          [52, 122],
          [62, 128],
          [69, 129],
          [75, 132],
          [74, 141],
          [69, 147],
          [62, 141],
          [54, 134],
        ],
        [
          [54, 123],
          [62, 128],
          [69, 129],
          [75, 132],
        ],
      ],
      [
        [
          [87, 133],
          [92, 131],
          [98, 134],
          [104, 132],
          [108, 133],
          [108, 142],
          [103, 150],
          [98, 145],
          [92, 148],
          [87, 140],
        ],
        [
          [87, 133],
          [92, 131],
          [98, 134],
          [104, 132],
          [108, 133],
        ],
      ],
      [
        [
          [120, 132],
          [126, 129],
          [134, 129],
          [146, 121],
          [142, 134],
          [134, 143],
          [127, 139],
          [121, 146],
        ],
        [
          [120, 132],
          [126, 129],
          [134, 129],
          [145, 122],
        ],
      ],
    ]) {
      PG(p, rock, R);
      for (let i = 1; i < edge.length; i++) p.line(...edge[i - 1], ...edge[i], hot); // the reflection on the rim
    }
  }

  function lavaFlows(p) {
    // first the crust of all of them, then the rest: where they fork they stay one piece
    for (const [col, k, grow, lift] of [
      ['#6e160c', 1, 1.8, 0],
      ['#d8481a', 1, 0, 0],
      ['#ff8a1e', 0.66, 0, 0.6],
      ['#ffd23a', 0.3, 0, 0.9],
    ]) {
      // the lake in the mouth, with the same passes: the flow is its overflow
      p.ball(98 - lift, 130 - lift, 33 * (0.4 + 0.6 * k) + grow, 5.4 * k + grow, [col], false);
      for (const path of FLOWS)
        path.forEach(([x, y, w], i) => {
          const r = w * (1 + 0.2 * Math.sin(i / 3.4) * Math.min(1, i / 12)); // the lava is thick: it comes down in swells
          p.ball(x - lift, y, r * k + grow, r * k + grow, [col], false);
        });
    }
    // the round tongue at the bottom, and a few black clods dragged along
    for (const path of [FLOWS[0], FLOWS[1], FLOWS[2]]) {
      const [x, y, w] = path[path.length - 1];
      p.ball(x, y, w * 2.1, w * 0.8, ['#d8481a']);
      p.ball(x - 1, y - 1, w * 1.3, w * 0.4, ['#ffd23a'], false);
    }
    for (const path of FLOWS)
      for (let i = 17; i < path.length - 6; i += 29) {
        const [x, y, w] = path[i];
        p.ball(x + w * 0.45, y, w * 0.34, w * 0.5, ['#7a2010'], false);
      }
  }

  /** The lava flows: glows running down each flow */
  function lavaLive(T) {
    for (const [j, path] of FLOWS.entries())
      for (let at = (T / 90 + j * 7) % 22; at < path.length - 2; at += 22) {
        const [x, y, w] = path[at | 0],
          [nx, ny] = path[(at | 0) + 2];
        const wide = Math.max(1, Math.round(w * 0.7));
        box('#ffe878', Math.round(x - wide / 2 - 0.6), Math.round(y), wide, 2);
        box('#fff6c0', Math.round((x + nx) / 2 - 1), Math.round((y + ny) / 2), 1, 2);
      }
  }

  /** 22: the bridge over the lava, in the distance */
  function* vBridge() {
    box('#8a2a18', 186, 290, 190, 20);
    box('#d8641e', 186, 295, 190, 9);
    for (const x of [196, 226, 272, 314, 352]) box('#ffb12a', x, 299, 15, 2);
    yield* layer((p) => {
      const C = ['#1c1016', '#32202a', '#4a3038', '#6a444a'];
      // piers and arches
      for (let i = 0; i < 6; i++) {
        const x = 192 + i * 34;
        RC(p, x - 5, 278, 10, 28, C.slice(0, 3));
        p.line(x - 3, 280, x - 3, 304, C[3]);
        if (i < 5)
          PG(
            p,
            [
              [x + 5, 278],
              [x + 29, 278],
              [x + 29, 290],
              [x + 24, 283],
              [x + 17, 280],
              [x + 10, 283],
              [x + 5, 290],
            ],
            C.slice(0, 3),
          );
      }
      RC(p, 184, 270, 194, 8, C.slice(0, 3));
      p.line(184, 271, 376, 271, C[3]);
      for (let x = 188; x < 372; x += 9) RC(p, x, 262, 3, 8, C.slice(0, 3));
      RC(p, 184, 259, 194, 3, C.slice(0, 3));
      // the two dragon statues on guard
      for (const [x, e] of [
        [236, 1],
        [326, -1],
      ]) {
        RC(p, x - 9, 248, 18, 24, C.slice(0, 3));
        PG(
          p,
          [
            [x - 6 * e, 248],
            [x - 3 * e, 222],
            [x + 4 * e, 214],
            [x + 8 * e, 224],
            [x + 6 * e, 248],
          ],
          C.slice(0, 3),
        );
        PG(
          p,
          [
            [x + 2 * e, 232],
            [x + 15 * e, 204],
            [x + 17 * e, 220],
            [x + 22 * e, 218],
            [x + 18 * e, 232],
            [x + 7 * e, 242],
          ],
          C.slice(0, 3),
        );
        p.line(x + 4 * e, 232, x + 15 * e, 206, C[3]);
        PG(
          p,
          [
            [x + 3 * e, 216],
            [x - 3 * e, 204],
            [x - 13 * e, 207],
            [x - 12 * e, 213],
            [x - 2 * e, 214],
          ],
          C.slice(0, 3),
        );
        p.line(x - 1 * e, 206, x + 6 * e, 196, C[3], 2);
        p.dot(x - 5 * e, 208, '#ffd834', 2);
      }
    }, '#12080e');
  }

  /** 23: the rim of the crater, lit from inside */
  function* vCrater() {
    for (const d of [0, -380, 380, -760, 760]) {
      disc('#4e1c1a', d + 292, 258, 56, 40);
      disc('#7a2c1c', d + 292, 268, 40, 28);
      disc('#b0481e', d + 292, 278, 24, 16);
      const r = randomFrom(233);
      yield* layer((p) => {
        const C = ['#14090f', '#24121a', '#38202a', '#563038'];
        for (const [a, w, h] of [
          [-52, 18, 92],
          [-32, 20, 126],
          [-14, 15, 76],
          [52, 20, 90],
          [32, 20, 122],
          [14, 15, 72],
        ])
          crag(p, r, d + 292 + a, 302, w, h, C);
      }, '#12080e');
    }
  }

  function embers(T, count = 46) {
    for (let i = 0; i < count; i++) {
      const x = X0 + ((i * 151 + Math.sin(T / 700 + i) * 10 + 4000) % WIDE),
        y = 400 - ((i * 67 + T * 0.018 * (1 + (i % 3))) % 400);
      box(i % 3 ? '#d8541e' : '#ffb12a', x | 0, y | 0, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    }
  }

  const SMOKE_INK = '#12070d';
  // shadow, tone, light: up high the colour of the night, above the mouth the reflection of the lava
  const SMOKE = ['#3c262d', '#553940', '#73524f'];
  const SMOKE_GLOW = ['#57251f', '#7a3422', '#a84c22'];
  const SMOKE_MOUTH = 128;

  /**
   * The volcano's smoke, as in cartoons: a single column, smooth, with a crisp outline, rising from the mouth to the
   * top of the sky, widening and swaying. It is drawn in rows: the wave rises with time.
   */
  function smoke(T) {
    const rows = [];
    for (let y = SMOKE_MOUTH; y >= -2; y--) {
      const h = (SMOKE_MOUTH - y) / SMOKE_MOUTH, // 0 at the mouth, 1 at the top
        // wide, soft bends, rising with time
        bend = Math.sin(h * 8.5 - T / 650),
        x = 98 + 30 * h ** 1.4 + bend * 22 * Math.min(1, h * 2.2),
        // thick: narrow only where it leaves the crater
        w = 22 + 24 * h ** 0.6,
        // at the bottom it closes round, resting inside the lava lake
        foot = Math.sqrt(1 - Math.max(0, (y - SMOKE_MOUTH + 6) / 7) ** 2),
        left = w * foot,
        right = w * foot;
      rows.push({
        y,
        x,
        a: Math.round(x - left),
        b: Math.round(x + right),
        tones: h < 0.06 ? SMOKE_GLOW : SMOKE,
      });
    }
    // the outline covers the neighbouring rows too: on slanted stretches it does not open up
    rows.forEach((q, i) => {
      const near = [rows[i - 1] ?? q, q, rows[i + 1] ?? q],
        a = Math.min(...near.map((n) => n.a)) - 1,
        b = Math.max(...near.map((n) => n.b)) + 1;
      box(SMOKE_INK, a, q.y - 1, b - a, 3);
    });
    for (const { y, a, b, tones } of rows) {
      const w = b - a;
      box(tones[1], a, y, w, 1);
      box(tones[2], a + 1, y, Math.round(w * 0.2), 1);
      box(tones[0], b - Math.round(w * 0.28), y, Math.round(w * 0.28), 1);
    }
    // the cartoon curls: swirls rising, one to the right and one to the left
    for (let j = 0; j < 6; j++) {
      const rise = (j / 6 + T / 7800) % 1,
        q = rows[Math.round(rise * (rows.length - 1))],
        side = j % 2 ? 1 : -1,
        w = q.b - q.a,
        r = Math.min(13, w * 0.24),
        cx = (q.a + q.b) / 2 + side * w * 0.2;
      for (let i = 0; i <= 60; i++) {
        const k = i / 60,
          angle = Math.PI * (0.15 + 1.75 * k),
          d = r * (1 - 0.62 * k),
          x = Math.round(cx - side * Math.cos(angle) * d),
          y = Math.round(q.y - Math.sin(angle) * d);
        if (y > SMOKE_MOUTH - 2) continue;
        const t = k < 0.65 ? 2 : 1; // the stroke thins toward the centre of the swirl
        box(q.tones[2], x, y, t, t);
      }
    }
  }

  function slopesLive(T) {
    lavaLive(T);
    smoke(T);
    embers(T);
  }

  function* slopes() {
    const r = randomFrom(221),
      amb = '#28141a';
    nightSky(r, EN);
    moon(['#40201f', '#4c2824', '#8a5a4c', '#a87460']);
    for (const [x, y, s] of [
      [270, 60, 1.3],
      [-150, 90, 1.4],
      [470, 70, 1.4],
      [700, 90, 1.3],
    ])
      cloud('#2e161c', x, y, s);
    yield* layer((p) => {
      const C = ['#1c0e14', '#2a151b', '#3a1d22', '#4e2a2a'];
      for (const d of [0, -440, 440, -880])
        for (const [x, w, h] of [
          [250, 40, 74],
          [300, 52, 112],
          [356, 36, 66],
          [-40, 46, 90],
          [-96, 40, 60],
        ])
          crag(p, r, d + x, 312, w, h, C);
    }, '#14080e');
    yield;
    yield* layer((p) => {
      volcano(p, r, 98, 312, 190);
      lavaFlows(p);
      frontLip(p);
    }, '#12070c');
    yield* vBridge();
    yield;
    field(r, ['#20141a', '#2a1a20', '#382428']);
    yield* trail(r, ['#180e14', '#342426', '#443230', '#5a443c', '#74584a']);
    const V = dim(['#120a0e', '#241820', '#3a2830', '#584048'], 0.06, amb),
      W = dim(['#120c10', '#241a1e', '#382a2c', '#503e3c'], 0.05, amb),
      B = dim(T_BONE, 0.12, amb),
      L = dim(T_LAVA, 0.06, amb);
    // lit cracks and lava pools with crusts
    yield* layer((p) => {
      rep((d) => {
        for (const [x, y, w] of [
          [64, 322, 46],
          [196, 318, 30],
          [330, 330, 26],
        ]) {
          p.ball(d + x, y, w, 7, [L[1]]);
          p.ball(d + x, y, w - 6, 4.4, [L[2]], false);
          p.ball(d + x - 6, y - 1, w * 0.4, 2, [L[3]], false);
          for (const [a, b, q] of [
            [-0.45, 1, 8],
            [0.3, -1, 10],
            [0.6, 2, 6],
          ])
            p.ball(d + x + a * w, y + b, q, 2.2, V, false);
        }
        for (const pts of [
          [
            [100, 336],
            [112, 342],
            [110, 352],
            [124, 358],
          ],
          [
            [226, 340],
            [216, 348],
            [222, 358],
          ],
          [
            [20, 340],
            [30, 350],
            [24, 358],
          ],
        ])
          for (let i = 1; i < pts.length; i++) {
            p.line(d + pts[i - 1][0], pts[i - 1][1], d + pts[i][0], pts[i][1], L[1], 2);
            p.line(d + pts[i - 1][0], pts[i - 1][1], d + pts[i][0], pts[i][1], L[3]);
          }
      });
    }, '#1a0a0e');
    yield* layer((p) => {
      rep((d) => {
        dragonBones(p, d + 196, 352, B);
        // basalt columns
        for (const [x, hs] of [
          [14, [34, 58, 44, 22]],
          [334, [26, 46, 62, 34]],
        ])
          hs.forEach((h, i) => {
            const a = d + x + i * 11 - 22;
            RC(p, a, 354 - h, 11, h, [V[1]]);
            RC(p, a, 354 - h, 4, h, [V[2]]);
            PG(
              p,
              [
                [a, 354 - h],
                [a + 3, 351 - h],
                [a + 9, 351 - h],
                [a + 11, 354 - h],
                [a + 8, 357 - h],
                [a + 3, 357 - h],
              ],
              [V[3]],
            );
            for (let y = 364 - h; y < 350; y += 13) p.line(a, y, a + 10, y, V[0]);
          });
        // monoliths with the dragon's runes
        for (const [x, h] of [
          [68, 62],
          [160, 40],
        ]) {
          PG(
            p,
            [
              [d + x - 11, 353],
              [d + x - 9, 353 - h],
              [d + x + 1, 344 - h],
              [d + x + 10, 355 - h],
              [d + x + 12, 353],
            ],
            V,
          );
          p.line(d + x + 1, 345 - h, d + x + 3, 350, V[0]);
          for (let a = 13; a < h - 4; a += 13) {
            p.line(d + x - 5, 353 - a, d + x - 2, 348 - a, '#f0802a');
            p.line(d + x - 2, 348 - a, d + x - 5, 344 - a, '#f0802a');
            p.line(d + x - 6, 348 - a, d + x - 2, 348 - a, '#ffc040');
          }
        }
      });
      for (const x of [-36, 376, -416, 756]) bareP(p, r, x, 346, 20, 190, W);
      for (let i = 0; i < 22; i++) rock(p, int(r, X0, X1), int(r, 340, 359), int(r, 9, 18), int(r, 6, 11), V);
    });
  }

  /** The carved dragon head, facing front: lava comes out of its mouth at height t */
  function gargoyle(p, x, t, S) {
    const P = (pts, c = S) =>
      PG(
        p,
        pts.map(([a, b]) => [x + a, t + b]),
        c,
      );
    for (const e of [-1, 1]) {
      const M = (pts, c) =>
        P(
          pts.map(([a, b]) => [a * e, b]),
          c,
        );
      // curved horns and crests
      p.limb(x + e * 14, t - 40, 5, x + e * 30, t - 52, 3.4, T_HORN);
      p.limb(x + e * 30, t - 52, 3.4, x + e * 37, t - 68, 2, T_HORN);
      p.limb(x + e * 37, t - 68, 2, x + e * 33, t - 80, 0.6, T_HORN);
      for (const k of [0.25, 0.5, 0.75])
        p.line(
          x + e * (14 + 16 * k) - 2,
          t - 37 - 12 * k,
          x + e * (14 + 16 * k) + 1,
          t - 45 - 12 * k,
          T_HORN[0],
        );
      M([
        [20, -30],
        [34, -30],
        [24, -22],
      ]);
      M([
        [21, -20],
        [33, -14],
        [22, -10],
      ]);
      // cheeks
      M([
        [8, -36],
        [22, -36],
        [27, -24],
        [21, -4],
        [11, 2],
        [8, -14],
      ]);
    }
    P([
      [-14, -46],
      [-6, -50],
      [0, -56],
      [6, -50],
      [14, -46],
      [17, -34],
      [8, -26],
      [-8, -26],
      [-17, -34],
    ]);
    for (const [b, w] of [
      [-52, 3],
      [-45, 4],
    ])
      P(
        [
          [-w, b + 4],
          [0, b - 3],
          [w, b + 4],
        ],
        [S[2], S[3], S[3]],
      );
    // brow arches, lit eyes
    for (const e of [-1, 1]) {
      P(
        [
          [e * 3, -30],
          [e * 16, -38],
          [e * 19, -33],
          [e * 6, -25],
        ],
        ['#0c0608'],
      );
      P(
        [
          [e * 7, -30],
          [e * 14, -34],
          [e * 13, -30],
          [e * 9, -28],
        ],
        ['#ffd834'],
      );
      P(
        [
          [e * 2, -32],
          [e * 17, -43],
          [e * 22, -37],
          [e * 16, -37],
        ],
        [S[2], S[3], S[3]],
      );
    }
    // snout and nostrils
    P([
      [-7, -28],
      [7, -28],
      [11, -13],
      [13, -8],
      [0, -5],
      [-13, -8],
      [-11, -13],
    ]);
    p.line(x, t - 27, x, t - 14, S[0]);
    for (const e of [-1, 1]) {
      p.ball(x + e * 6, t - 11, 2.6, 2.2, ['#0c0608'], false);
      p.line(x + e * 5, t - 22, x + e * 9, t - 19, S[0]);
    }
    // jaws
    P(
      [
        [-14, -7],
        [14, -7],
        [11, 8],
        [0, 11],
        [-11, 8],
      ],
      ['#1a0608'],
    );
    P(
      [
        [-9, -3],
        [9, -3],
        [8, 6],
        [-8, 6],
      ],
      ['#f0802a'],
    );
    P(
      [
        [-5, -1],
        [5, -1],
        [5, 6],
        [-5, 6],
      ],
      ['#ffd834'],
    );
    for (const a of [-12, -7, 5, 10])
      P(
        [
          [a, -7],
          [a + 3, -7],
          [a + 1.5, a === -12 || a === 10 ? 3 : 0],
        ],
        [T_HORN[2], T_HORN[3], '#e8dcc0'],
      );
    P([
      [-15, 5],
      [-11, 8],
      [0, 11],
      [11, 8],
      [15, 5],
      [10, 17],
      [0, 20],
      [-10, 17],
    ]);
    for (const a of [-10, -4, 2, 8])
      P(
        [
          [a, 11],
          [a + 2, a === -10 || a === 8 ? 3 : 6],
          [a + 4, 11],
        ],
        [T_HORN[2], T_HORN[3], '#e8dcc0'],
      );
  }

  /** The statue at the centre of the bridge: the dragon with open wings */
  function idol(p, x, V) {
    for (const e of [-1, 1]) {
      const M = (pts, c) =>
        PG(
          p,
          pts.map(([a, b]) => [x + a * e, b]),
          c,
        );
      M(
        [
          [4, 262],
          [18, 228],
          [44, 216],
          [40, 232],
          [47, 244],
          [34, 241],
          [34, 258],
          [23, 251],
          [18, 268],
          [10, 264],
        ],
        [V[0], V[1], V[1]],
      );
      p.limb(x + e * 5, 262, 2.6, x + e * 19, 229, 2, V);
      p.limb(x + e * 19, 229, 2, x + e * 44, 216, 0.8, V);
      p.limb(x + e * 19, 229, 1, x + e * 46, 243, 0.6, V);
      p.limb(x + e * 19, 229, 1, x + e * 33, 257, 0.6, V);
      p.limb(x + e * 19, 229, 3, x + e * 20, 221, 0.6, V);
      p.limb(x + e * 8, 270, 4, x + e * 13, 282, 2.4, V);
    }
    PG(
      p,
      [
        [x - 10, 282],
        [x - 12, 264],
        [x - 6, 250],
        [x + 6, 250],
        [x + 12, 264],
        [x + 10, 282],
      ],
      V,
    );
    for (let b = 256; b < 280; b += 5) p.line(x - 4, b, x + 4, b, V[3]);
    PG(
      p,
      [
        [x - 6, 252],
        [x - 5, 238],
        [x + 5, 238],
        [x + 6, 252],
      ],
      V,
    );
    PG(
      p,
      [
        [x - 10, 236],
        [x - 7, 228],
        [x + 7, 228],
        [x + 10, 236],
        [x + 4, 248],
        [x, 250],
        [x - 4, 248],
      ],
      V,
    );
    for (const e of [-1, 1]) {
      p.limb(x + e * 6, 230, 2.4, x + e * 14, 218, 0.6, T_HORN);
      p.dot(x + e * 4, 234, '#ff3b3b', 3);
    }
  }

  function* bridge() {
    const r = randomFrom(231),
      amb = '#28121a',
      V = dim(['#160c12', '#2a1a22', '#442e36', '#664850'], 0.06, amb),
      S = dim(['#1e141a', '#38262e', '#543c44', '#745a60'], 0.08, amb),
      S2 = dim(['#241a20', '#40303a', '#5c4850', '#786068'], 0.1, amb),
      B = dim(T_BONE, 0.14, amb);
    box('#180c14', X0, 0, WIDE, 400);
    box('#24101a', X0, 90, WIDE, 310);
    box('#36161c', X0, 170, WIDE, 230);
    box('#52201c', X0, 236, WIDE, 164);
    yield* layer((p) => {
      const C = ['#1a0c14', '#24121a', '#301a20', '#442628'];
      for (const d of [0, -420, 420, -840])
        for (const [x, w, h] of [
          [-56, 54, 240],
          [6, 34, 130],
          [62, 26, 90],
          [262, 34, 110],
          [312, 46, 210],
          [160, 40, 76],
        ])
          crag(p, r, d + x, 300, w, h, C);
    }, '#12070c');
    yield;
    yield* vCrater();
    yield;

    // the two rock towers holding the heads
    const HEADS = [
      [100, 158],
      [222, 128],
    ];
    yield* layer(
      (p) =>
        rep((d) => {
          for (const [x, t] of HEADS) {
            crag(p, r, d + x, 300, 50, 300 - (t - 68), S);
            crag(p, r, d + x - 30, 300, 24, (300 - t) * 0.55, S);
            crag(p, r, d + x + 32, 300, 22, (300 - t) * 0.42, S);
            for (let y = t + 34; y < 270; y += 30) {
              p.line(d + x - 30, y, d + x - 16, y + 7, S[0]);
              p.line(d + x + 14, y + 12, d + x + 30, y + 6, S[0]);
            }
            stream(
              p,
              [
                [d + x + 24, t + 40, 1],
                [d + x + 28, t + 74],
                [d + x + 22, t + 108],
                [d + x + 30, 286, 2.4],
              ],
              1.6,
            );
          }
        }),
      '#160a10',
    );
    yield;

    box('#a83418', X0, 280, WIDE, 120);
    box('#d8581c', X0, 284, WIDE, 116);
    patches(r, '#f0802a', 90, 290, 398, 20, 60);
    patches(r, '#a83418', 60, 288, 398, 14, 44);
    patches(r, '#ffc040', 34, 292, 398, 10, 30);
    for (const d of [0, -380, 380, -760, 760])
      for (const [x, t] of HEADS) {
        box('#8a2414', d + x - 9, t + 5, 18, 290 - t);
        box('#e0641e', d + x - 6, t + 5, 12, 290 - t);
        box('#ffc040', d + x - 2, t + 8, 4, 284 - t);
        disc('#ffc040', d + x, 292, 17, 4);
        disc('#ffe27a', d + x, 291, 9, 2);
      }
    yield* layer((p) => {
      rep((d) => {
        for (const [x, t] of HEADS) gargoyle(p, d + x, t, S2);
        // floating crusts
        for (const [x, y, w] of [
          [30, 292, 20],
          [70, 296, 12],
          [160, 290, 14],
          [262, 294, 18],
          [330, 291, 24],
        ])
          PG(
            p,
            [
              [d + x - w, y],
              [d + x - w * 0.4, y - 4],
              [d + x + w * 0.5, y - 3],
              [d + x + w, y + 1],
              [d + x, y + 4],
            ],
            V,
          );
      });
    });
    yield;

    // the bridge: parapet, arches with keystones, corbels
    yield* layer((p) => {
      RC(p, X0, 322, WIDE, 78, [S2[1]]);
      for (let y = 326, j = 0; y < 400; y += 12, j++)
        for (let x = X0 - (j % 2) * 14; x < X1; x += 28) {
          p.line(x, y + 11, x + 27, y + 11, S2[0]);
          p.line(x + 27, y, x + 27, y + 11, S2[0]);
          p.line(x + 1, y, x + 24, y, S2[2]);
          const q = int(r, 0, 6);
          if (q === 0) RC(p, x + 1, y + 1, 26, 10, [S2[2]]);
          else if (q === 1) p.line(x + 8, y + 2, x + 13, y + 9, S2[0]);
        }
      RC(p, X0, 319, WIDE, 6, S2);
      for (let x = X0 + 6; x < X1; x += 19) {
        RC(p, x + 2, 315, 11, 4, S2);
        PG(
          p,
          [
            [x + 4, 315],
            [x + 2, 309],
            [x + 5, 304],
            [x + 10, 304],
            [x + 13, 309],
            [x + 11, 315],
          ],
          S2,
        );
        RC(p, x + 4, 301, 7, 4, S2);
      }
      RC(p, X0, 294, WIDE, 8, S2);
      for (let x = X0; x < X1; x += 24) p.line(x, 295, x, 300, S2[0]);
      rep((d) => {
        for (const x of [-30, 160]) {
          RC(p, d + x - 15, 290, 30, 36, S2);
          RC(p, d + x - 19, 282, 38, 8, S2);
          RC(p, d + x - 9, 296, 18, 20, [S2[1]]);
          skullP(p, d + x, 312, 1.1, B);
          idol(p, d + x, V);
        }
        for (const x of [64, 256]) {
          RC(p, d + x - 3, 290, 6, 6, T_IRON);
          PG(
            p,
            [
              [d + x - 11, 280],
              [d + x + 11, 280],
              [d + x + 7, 292],
              [d + x - 7, 292],
            ],
            T_IRON,
          );
          p.line(d + x - 10, 281, d + x + 9, 281, T_IRON[3]);
        }
        // the torn banner and the chains
        const R = dim(T_RED, 0.1, amb);
        PG(
          p,
          [
            [d + 204, 322],
            [d + 230, 322],
            [d + 232, 352],
            [d + 225, 344],
            [d + 220, 356],
            [d + 213, 345],
            [d + 206, 350],
          ],
          R,
        );
        p.line(d + 217, 328, d + 212, 338, T_GOLD[2], 2);
        p.line(d + 217, 328, d + 223, 338, T_GOLD[2], 2);
        for (const [a, b] of [
          [88, 138],
          [268, 318],
        ])
          for (let i = 0; i <= 8; i++)
            p.ball(d + a + ((b - a) * i) / 8, 324 + Math.sin((i / 8) * Math.PI) * 16, 3, 2.4, T_IRON);
      });
    });
    yield;

    yield* trail(r, ['#180e14', '#342628', '#463432', '#5c463e', '#78604e']);
    yield* layer((p) => {
      rep((d) => {
        for (const [x, k] of [
          [100, 0],
          [290, 1],
          [30, 2],
        ]) {
          skullP(p, d + x, 356, 1.1, B);
          if (k) {
            p.line(d + x + 12, 356, d + x + 30, 350, '#8490a6', 2);
            p.ball(d + x - 16, 350, 7, 8, dim(T_RED, 0.2, amb));
            p.ball(d + x - 16, 350, 2, 2.4, T_IRON);
          }
        }
        for (const x of [70, 140, 190, 250])
          PG(
            p,
            [
              [d + x - 7, 356],
              [d + x - 3, 349],
              [d + x + 5, 350],
              [d + x + 8, 356],
            ],
            S2,
          );
      });
    });
  }

  function bridgeLive(T) {
    for (const d of [0, -380, 380])
      for (const x of [64, 256]) {
        const k = Math.floor(T / 110) % 3;
        box('#b0241a', d + x - 7, 272 - k, 14, 8 + k);
        box('#e8702a', d + x - 5, 267 - k, 10, 12 + k);
        box('#ffd834', d + x - 2, 271 - k, 5, 9 + k);
      }
    for (const d of [0, -380, 380, -760])
      for (const [x, t] of [
        [100, 158],
        [222, 128],
      ])
        for (let i = 0; i < 4; i++)
          box('#ffe27a', d + x - 3 + (i % 2) * 5, (t + 6 + ((T * 0.05 + i * 36) % 130)) | 0, 2, 7);
    embers(T);
  }

  function coins(p, r, x, y, w, h, G, n) {
    for (let i = 0; i < n; i++) {
      const a = r() * 2 - 1,
        k = r() * (1 - a * a);
      p.ball(x + a * w, y - k * h, 2.2, 1.3, [G[1], G[2], G[3]]);
    }
  }

  // ----- The crater's lava: it flows and boils. Drawn on a strip of its own, cut out where the nest and the rocks cover it -----

  const LAVA_TOP = 280; // the strip starts just above the lava
  const LAVA_SHORE = 284;
  const LAVA_H = 26;
  const lavaStrip = lazy(() => {
    const strip = document.createElement('canvas');
    strip.width = WIDE;
    strip.height = LAVA_H;
    return strip;
  });
  let lavaMask = null;

  /** Where the lava shows: all of the strip, minus the layers that cutOut takes away */
  function newMask() {
    const mask = document.createElement('canvas');
    mask.width = WIDE;
    mask.height = LAVA_H;
    mask.getContext('2d').fillRect(0, 0, WIDE, LAVA_H);
    return mask;
  }

  function cutOut(mask, sheet) {
    const m = mask.getContext('2d');
    m.globalCompositeOperation = 'destination-out';
    m.drawImage(sheet, 0, -LAVA_TOP);
  }

  // The nest on its own: what falls into the lava is drawn behind it
  const NEST_TOP = 240;
  const NEST_H = 77; // down to the barricades, which stay in front
  let nest = null;

  function keepNest(sheet) {
    nest = document.createElement('canvas');
    nest.width = WIDE;
    nest.height = NEST_H;
    nest.getContext('2d').drawImage(sheet, 0, -NEST_TOP);
  }

  const drawNest = () => nest && g.drawImage(nest, X0, NEST_TOP);

  /** A crust or a bright vein carried by the current: the nearer to us, the faster */
  function drift(T, i, color, tall) {
    const y = 291 + ((i * 7) % 14),
      w = 14 + ((i * 29) % 30),
      span = WIDE + 90,
      x = X0 - 60 + ((i * 131 + T * (0.007 + (y - 288) * 0.0011)) % span),
      sway = Math.round(Math.sin(T / 520 + i * 1.7));
    box(color, x | 0, y + sway, w, tall);
    box(color, (x | 0) + 4, y + sway - 1, w - 9, 1);
    box(color, (x | 0) + 3, y + sway + tall, w - 11, 1);
  }

  /** A bubble swells, bursts and leaves a ring; each time somewhere else. No drops: too many particles (Claudio) */
  function bubble(T, i) {
    const life = 1500 + ((i * 370) % 1400),
      turn = Math.floor((T + i * 613) / life),
      k = ((T + i * 613) % life) / life,
      x = X0 + ((i * 97 + turn * 211) % WIDE),
      y = 294 + ((i * 5 + turn * 3) % 9),
      big = 3 + ((i + turn) % 4);
    if (k < 0.55) {
      const size = Math.max(1, Math.round((big * k) / 0.55));
      for (let j = 0; j <= size; j++) {
        const half = Math.round(Math.sqrt((size + 0.4) ** 2 - j * j));
        box('#8a2414', x - half - 1, y - j, half * 2 + 2, 1);
        box(j > size * 0.5 ? '#ffb12a' : '#f07a24', x - half, y - j, half * 2, 1);
      }
      box('#8a2414', x - 1, y - size - 1, 2, 1);
      if (size > 2) box('#fff0a0', x - size + 2, y - size + 1, 2, 1);
    } else if (k < 0.92) {
      const u = (k - 0.55) / 0.37,
        ring = Math.round(big + u * 7);
      if (u < 0.6) {
        box('#ffd834', x - ring, y, 4, 1);
        box('#ffd834', x + ring - 4, y, 4, 1);
        box('#ffd834', x - ring + 4, y + 1, ring * 2 - 8, 1);
      }
    }
  }

  function boilingLava(T) {
    box('#8a2414', X0, LAVA_SHORE, WIDE, LAVA_H);
    box('#e0641e', X0, 290, WIDE, LAVA_H);
    // the far shore laps: a wave runs along the rim
    for (let x = X0; x < X1; x += 4) {
      const wave = Math.round(1.1 * Math.sin(x / 13 + T / 420) + 0.9 * Math.sin(x / 29 - T / 610));
      box('#b8401a', x, 287 + wave, 4, 4);
      box('#ffa030', x, 290 + wave, 4, 1);
    }
    for (let i = 0; i < 46; i++) drift(T, i, i % 3 ? '#ffc040' : '#f08a28', 1 + (i % 2));
    for (let i = 0; i < 26; i++) drift(T, i + 50, i % 4 ? '#a83418' : '#6e1c14', 2);
    for (let i = 0; i < 22; i++) bubble(T, i);
  }

  function craterLive(T) {
    if (lavaMask) {
      const main = g,
        strip = lavaStrip();
      g = strip.getContext('2d');
      g.setTransform(1, 0, 0, 1, -X0, -LAVA_TOP);
      g.clearRect(X0, LAVA_TOP, WIDE, LAVA_H);
      boilingLava(T);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(lavaMask, X0, LAVA_TOP);
      g.globalCompositeOperation = 'source-over';
      g = main;
      g.drawImage(strip, X0, LAVA_TOP);
    }
    glints(T);
    embers(T, 20);
  }

  /** The gold winks here and there */
  function glints(T) {
    const spots = [
      [84, 296],
      [12, 307],
      [38, 304],
      [286, 306],
      [306, 300],
      [262, 309],
      [214, 300],
      [128, 303],
      [180, 308],
      [100, 311],
      [236, 291],
      [150, 311],
    ];
    const n = Math.floor(T / 420),
      k = (T % 420) / 420;
    for (const d of [0, -380, 380])
      for (const shift of [0, 3]) {
        const [x, y] = spots[(n * 3 + shift) % spots.length],
          reach = k < 0.25 || k > 0.75 ? 1 : 2;
        box('#fff6cc', d + x - reach, y, reach * 2 + 1, 1);
        box('#fff6cc', d + x, y - reach, 1, reach * 2 + 1);
      }
  }

  // ----- The hoard -----

  /** Cut stone: lit facet, dark facet, outline */
  function gem(p, x, y, s, ramp) {
    PG(
      p,
      [
        [x - s, y - s * 0.3],
        [x - s * 0.5, y - s],
        [x + s * 0.5, y - s],
        [x + s, y - s * 0.3],
        [x, y + s],
      ],
      [ramp[1]],
    );
    PG(
      p,
      [
        [x - s * 0.5, y - s],
        [x + s * 0.5, y - s],
        [x + s * 0.2, y - s * 0.2],
        [x - s * 0.4, y - s * 0.2],
      ],
      [ramp[2]],
    );
    PG(
      p,
      [
        [x + s * 0.3, y - s * 0.2],
        [x + s, y - s * 0.3],
        [x, y + s],
      ],
      [ramp[0]],
    );
  }

  /** A coin lying down, with its rim and a lit edge */
  function coin(p, x, y, G, lit) {
    p.ball(x, y + 0.6, 3.4, 1.9, [G[0]]);
    p.ball(x, y, 3.2, 1.6, [lit ? G[3] : G[2]], false);
    p.line(x - 1, y, x + 1, y, G[1]);
  }

  function pile(p, x, y, n, G) {
    for (let i = 0; i < n; i++) {
      RC(p, x - 4, y - i * 3 - 3, 9, 3, [G[1], G[2], G[3]]);
      p.line(x - 3, y - i * 3 - 1, x + 3, y - i * 3 - 1, G[0]);
    }
    p.ball(x + 0.5, y - n * 3, 4.4, 1.5, [G[3]]);
  }

  function goblet(p, x, y, G, stone) {
    PG(
      p,
      [
        [x - 7, y - 17],
        [x + 7, y - 17],
        [x + 5, y - 9],
        [x + 2, y - 6],
        [x - 2, y - 6],
        [x - 5, y - 9],
      ],
      G,
    );
    p.ball(x, y - 17, 7, 2, [G[0]]);
    p.line(x - 6, y - 16, x + 6, y - 16, G[3]);
    RC(p, x - 1, y - 6, 3, 4, G);
    p.ball(x, y - 4, 2.4, 1.4, G);
    p.ball(x, y - 1, 6, 1.8, G);
    gem(p, x, y - 12, 2.6, stone);
  }

  function crown(p, x, y, G, red, stones) {
    p.ball(x, y - 9, 10, 6, red);
    PG(
      p,
      [
        [x - 12, y],
        [x - 14, y - 14],
        [x - 8, y - 8],
        [x - 5, y - 17],
        [x, y - 9],
        [x + 5, y - 17],
        [x + 8, y - 8],
        [x + 14, y - 14],
        [x + 12, y],
      ],
      G,
    );
    RC(p, x - 12, y - 4, 24, 5, G);
    for (const [a, b] of [
      [-14, -15],
      [-5, -18],
      [5, -18],
      [14, -15],
    ])
      p.ball(x + a, y + b, 1.7, 1.7, ['#e8e0d0']);
    [-8, 0, 8].forEach((a, i) => gem(p, x + a, y - 1.6, 2.2, stones[i % stones.length]));
  }

  /** Sword planted in the gold, leaning by lean */
  function sword(p, x, y, lean, G, stone) {
    const at = (up, side = 0) => [x + (lean * up) / 40 + side, y - up];
    // point down: the hilt is what sticks out
    PG(p, [at(0, -3), at(26, -3), at(26, 3), at(0, 3)], [T_IRON[3]]);
    PG(p, [at(0, 0), at(26, 0), at(26, 3), at(0, 3)], [T_IRON[2]]);
    p.line(...at(3, -1), ...at(25, -1), '#c8d0e0');
    PG(p, [at(25, -10), at(28, -11), at(29, 11), at(26, 10)], G);
    p.line(...at(30), ...at(38), '#4a2030', 3);
    for (const up of [31, 34, 37]) p.line(...at(up, -1), ...at(up + 1, 1), G[1]);
    p.ball(...at(41), 3, 3, G);
    p.dot(...at(41), stone[2], 2);
  }

  function roundShield(p, x, y, G, red) {
    p.ball(x, y, 13, 14, T_IRON);
    p.ball(x, y, 10.5, 11.5, red);
    PG(
      p,
      [
        [x - 2, y - 11],
        [x + 2, y - 11],
        [x + 2, y + 11],
        [x - 2, y + 11],
      ],
      G,
    );
    PG(
      p,
      [
        [x - 10, y - 2],
        [x + 10, y - 2],
        [x + 10, y + 2],
        [x - 10, y + 2],
      ],
      G,
    );
    p.ball(x, y, 4, 4.4, T_IRON);
    p.dot(x - 1, y - 1, '#c8d0e0', 2);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.4;
      p.dot(x + Math.cos(a) * 11.8, y + Math.sin(a) * 12.8, G[3]);
    }
  }

  /** Open chest, bound in iron, brimming with coins */
  function chest(p, r, x, y, G, amb) {
    const wood = dim(['#2a150c', '#56301a', '#7e4a26', '#a86c3a'], 0.08, amb);
    PG(
      p,
      [
        [x - 17, y - 15],
        [x - 14, y - 29],
        [x - 6, y - 34],
        [x + 8, y - 34],
        [x + 16, y - 29],
        [x + 18, y - 15],
      ],
      wood,
    );
    PG(
      p,
      [
        [x - 13, y - 15],
        [x - 11, y - 26],
        [x + 12, y - 26],
        [x + 14, y - 15],
      ],
      [wood[0]],
    );
    for (const a of [-11, 11]) p.line(x + a, y - 31, x + a * 1.2, y - 16, G[1], 2);
    for (let i = 0; i < 30; i++) {
      const a = r() * 2 - 1;
      coin(p, x + a * 13, y - 14 - (1 - a * a) * r() * 9, G, i % 3 === 0);
    }
    gem(p, x - 5, y - 20, 3, ['#1c4a7a', '#3a8ad0', '#a8e0ff']);
    gem(p, x + 6, y - 18, 3, ['#5e1022', '#c02c40', '#ff8a8a']);
    RC(p, x - 18, y - 13, 37, 14, wood);
    for (const b of [-9, -4]) p.line(x - 17, y + b, x + 17, y + b, wood[0]);
    for (const a of [-16, -2, 13]) RC(p, x + a, y - 14, 5, 15, [G[0], G[1], G[2]]);
    RC(p, x - 18, y - 14, 37, 3, G);
    RC(p, x - 3, y - 10, 7, 7, G);
    p.line(x, y - 8, x, y - 6, K);
  }

  /** Tall two-handled vase with a painted band */
  function vase(p, x, y, G, stone) {
    for (const e of [-1, 1]) {
      p.line(x + e * 4, y - 27, x + e * 10, y - 24, G[1], 2);
      p.line(x + e * 10, y - 24, x + e * 9, y - 16, G[1], 2);
    }
    p.ball(x, y - 12, 10, 11, G);
    PG(
      p,
      [
        [x - 4, y - 21],
        [x + 4, y - 21],
        [x + 3, y - 29],
        [x - 3, y - 29],
      ],
      G,
    );
    p.ball(x, y - 30, 5.5, 1.8, G);
    p.line(x - 4, y - 30, x + 4, y - 30, G[0]);
    PG(
      p,
      [
        [x - 10, y - 15],
        [x + 10, y - 15],
        [x + 10, y - 9],
        [x - 10, y - 9],
      ],
      [stone[0]],
    );
    for (const a of [-7, -2, 3])
      PG(
        p,
        [
          [x + a, y - 10],
          [x + a + 2.5, y - 14],
          [x + a + 5, y - 10],
        ],
        [G[3]],
      );
  }

  /** Golden dragon on a pedestal, with ruby eyes; s: size */
  function goldDragon(p, x, y, G, stone, s = 1) {
    const at = (list, e = 1) =>
      PG(
        p,
        list.map(([a, b]) => [x + a * e * s, y - b * s]),
        G,
      );
    for (const e of [-1, 1]) {
      at(
        [
          [4, 20],
          [8, 33],
          [17, 30],
          [15, 25],
          [16, 19],
          [12, 19],
          [11, 13],
          [5, 11],
        ],
        e,
      );
      for (const [a, b] of [
        [15, 25],
        [12, 19],
      ])
        p.line(x + 8 * e * s, y - 31 * s, x + a * e * s, y - b * s, G[1]);
    }
    p.ball(x, y - 12 * s, 6.5 * s, 8 * s, G);
    for (const k of [0, 3, 6]) p.line(x - 3 * s, y - (15 - k) * s, x + 3 * s, y - (15 - k) * s, G[0]);
    p.limb(x, y - 18 * s, 3.6 * s, x, y - 25 * s, 3.2 * s, G);
    for (const e of [-1, 1]) p.limb(x + e * 3 * s, y - 30 * s, 1.6 * s, x + e * 6 * s, y - 38 * s, 0.6, G);
    at([
      [-5, 32],
      [5, 32],
      [3, 23],
      [-3, 23],
    ]);
    p.dot(x - 2 * s, y - 29 * s, stone[1], 2);
    p.dot(x + 3 * s, y - 29 * s, stone[1], 2);
    RC(p, x - 10 * s, y - 5 * s, 20 * s, 5 * s, G);
    RC(p, x - 12 * s, y - 1, 24 * s, 4, G);
  }

  /** Bars of gold, stacked */
  function ingots(p, x, y, G) {
    for (const [a, b] of [
      [-15, 0],
      [0, 0],
      [15, 0],
      [-7.5, -7],
      [7.5, -7],
      [0, -14],
    ]) {
      PG(
        p,
        [
          [x + a - 7, y + b],
          [x + a - 5, y + b - 6],
          [x + a + 5, y + b - 6],
          [x + a + 7, y + b],
        ],
        [G[1], G[2], G[3]],
      );
      p.line(x + a - 4, y + b - 5, x + a + 4, y + b - 5, G[3]);
      p.line(x + a - 2, y + b - 2, x + a + 2, y + b - 2, G[0]);
    }
  }

  /** Dragon egg: pointed at the top, overlapping scales; tilt leans it; crack: lit from inside, 0 none, 1 or 2 which one */
  function scalyEgg(p, x, y, s, tilt, amb, hue, crack = 0) {
    const E = dim(hue, 0.06, amb),
      [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
    // design coordinates: base at 0, tip at -2.1, half width 0.78
    const at = (a, b) => [x + (a * cos - b * sin) * s, y + (a * sin + b * cos) * s];
    const half = (b) => {
      const t = b < -0.8 ? (b + 0.8) / -1.35 : (b + 0.8) / 0.82;
      return 0.8 * Math.sqrt(Math.max(0, 1 - t * t)) * (b < -0.8 ? 1 - 0.3 * t * t : 1);
    };
    const side = Array.from({ length: 15 }, (_, i) => -2.1 + (i * 2.1) / 14);
    PG(p, [...side.map((b) => at(half(b), b)), ...side.reverse().map((b) => at(-half(b), b))], [E[1]]);
    // from the base up: every row rests on the one below
    const step = 3.6 / s;
    for (let b = -0.12, row = 0; b > -1.95; b -= step, row++)
      for (let a = -0.8 + (row % 2) * step * 0.6; a < 0.8; a += step * 1.2) {
        const room = half(b) - Math.abs(a);
        if (room < 0.1) continue;
        // light from the top left
        const light = -a * 0.9 - (b + 1) * 0.55,
          tone = light > 0.62 ? 3 : light > -0.1 ? 2 : 1,
          [u, v] = at(a, b);
        p.ball(u, v, 2.5, 2.7, [E[0]], false);
        p.ball(u, v - 0.8, 2, 2, [E[tone]], false);
        if (tone === 3) p.dot(u - 0.5, v - 1.6, E[4]);
      }
    if (!crack) return;
    const paths =
      crack === 1
        ? [
            [
              [-0.3, -1.62],
              [-0.08, -1.36],
              [-0.24, -1.12],
              [0.08, -0.86],
              [-0.02, -0.66],
            ],
            [
              [-0.08, -1.36],
              [0.24, -1.2],
              [0.3, -1.02],
            ],
          ]
        : [
            [
              [0.34, -1.4],
              [0.1, -1.16],
              [0.26, -0.9],
              [0.06, -0.7],
            ],
            [
              [0.1, -1.16],
              [-0.16, -1.06],
            ],
          ];
    for (const path of paths)
      for (let i = 1; i < path.length; i++) p.line(...at(...path[i - 1]), ...at(...path[i]), '#5e1410', 3);
    for (const path of paths)
      for (let i = 1; i < path.length; i++) p.line(...at(...path[i - 1]), ...at(...path[i]), '#ff8a28');
    for (const path of paths) for (const q of path.slice(1, -1)) p.dot(...at(...q), '#ffe08a');
  }

  /** The clutch: five eggs close together, in a ring of charred branches */
  function clutch(p, r, x, y, amb) {
    const WINE = ['#210a18', '#4a1a2c', '#75293c', '#a04a50', '#d08070'],
      PLUM = ['#190c22', '#362040', '#573260', '#805082', '#b488a8'],
      wood = dim(T_BARK, 0.24, amb);
    for (const [a, b, c, d] of [
      [-38, 4, -30, -14],
      [36, 5, 33, -13],
      [-32, 6, -42, -8],
      [30, 6, 43, -7],
    ])
      p.limb(x + a, y + b, 2.6, x + c, y + d, 1, wood);
    scalyEgg(p, x - 16, y - 4, 17, -0.2, amb, PLUM);
    scalyEgg(p, x + 18, y - 4, 15, 0.26, amb, PLUM, 2);
    scalyEgg(p, x + 1, y, 21, 0.03, amb, WINE, 1);
    scalyEgg(p, x - 20, y + 6, 12.5, -0.34, amb, WINE, 2);
    scalyEgg(p, x + 20, y + 6, 11, 0.4, amb, WINE);
    for (let i = 0; i < 11; i++) {
      const a = -40 + i * 7.6,
        dip = 7 - (a / 40) ** 2 * 5;
      p.limb(
        x + a,
        y + dip + int(r, 0, 2),
        2.2,
        x + a + int(r, 12, 18) * (i % 2 ? 1 : -1),
        y + dip - int(r, 1, 6),
        1,
        wood,
      );
      if (i % 4 === 1) p.dot(x + a, y + dip - 1, '#ff9030', 2);
    }
  }

  function hoard(p, r, m, G, amb) {
    if (m + 200 < X0 || m - 200 > X1) return; // a copy out of the scene
    const RUBY = ['#5e1022', '#c02c40', '#ff8a8a'],
      SAPPHIRE = ['#1c3a7a', '#3a70d0', '#a8d0ff'],
      EMERALD = ['#0e4a30', '#2a9a5a', '#a0f0b0'],
      AMETHYST = ['#3a1c60', '#7a44b8', '#d0a8f8'],
      red = dim(T_RED, 0.12, amb);
    // the heap runs from one side of the scene to the other: high under the eggs, in low dunes at the sides, where the
    // lava stays in sight. It repeats every 380, so its ends meet
    const top = (x) =>
      304 -
      12 * Math.exp(-((x / 52) ** 2)) -
      9 * Math.exp(-(((x - 96) / 34) ** 2)) +
      2.2 * Math.cos((x * Math.PI) / 38) +
      1.4 * Math.sin((x * Math.PI) / 19);
    const outline = [];
    for (let x = -190; x <= 190; x += 10) outline.push([m + x, top(x)]);
    // what stands behind and sinks into the gold. Nothing is mirrored: weapons to the left, the great pieces to the right
    sword(p, m - 92, 307, -12, G, RUBY);
    goblet(p, m - 117, 307, G, EMERALD);
    goldDragon(p, m + 112, 301, G, RUBY, 1.1);
    vase(p, m + 146, 307, G, SAPPHIRE);
    goblet(p, m + 177, 308, G, AMETHYST);
    PG(p, [...outline, [m + 190, 319], [m - 190, 319]], [G[1]]);
    for (let y = 289; y < 320; y += 3)
      for (let x = -190 + ((y / 3) % 2) * 3; x < 190; x += 6) {
        const yy = y + int(r, -1, 1);
        if (yy > top(x) + 1) coin(p, m + x + int(r, -1, 1), yy, G, r() < 0.3);
      }
    ingots(p, m - 150, 314, G);
    crown(p, m - 72, 306, G, red, [RUBY, SAPPHIRE, EMERALD]);
    roundShield(p, m - 48, 304, G, red);
    chest(p, r, m + 74, 310, G, amb);
    pile(p, m - 176, 315, 3, G);
    pile(p, m - 105, 315, 2, G);
    pile(p, m + 50, 313, 3, G);
    pile(p, m + 128, 313, 5, G);
    pile(p, m + 137, 315, 3, G);
    pile(p, m + 166, 316, 2, G);
    clutch(p, r, m, 303, amb);
    // a string of pearls spills out of the chest
    for (let i = 0; i <= 11; i++) {
      const a = i / 11,
        [x, y] = [Math.round(m + 82 + a * 34), Math.round(298 + Math.sin(a * 2.4) * 15)];
      p.dot(x, y + 1, '#7a6a5a', 3);
      p.dot(x, y, '#f4eee0', 2);
    }
    for (const [x, y, s, ramp] of [
      [-62, 314, 3.4, SAPPHIRE],
      [-30, 316, 3, EMERALD],
      [-84, 313, 2.8, AMETHYST],
      [-128, 313, 3.2, RUBY],
      [-184, 313, 2.8, AMETHYST],
      [36, 315, 3, RUBY],
      [60, 316, 2.8, EMERALD],
      [98, 304, 3.4, AMETHYST],
      [104, 315, 3, RUBY],
      [158, 314, 3.4, EMERALD],
      [182, 314, 2.8, SAPPHIRE],
    ])
      gem(p, m + x, y, s, ramp);
  }

  function* crater() {
    const r = randomFrom(241),
      amb = '#241018',
      V = dim(['#160c12', '#2a1a22', '#442e36', '#664850'], 0.05, amb),
      V2 = dim(['#1c0e14', '#32161c', '#48222a', '#663438'], 0.06, amb),
      B = dim(T_BONE, 0.14, amb),
      G = dim(T_GOLD, 0.16, amb);
    nightSky(r, ['#140a12', '#200e18', '#34141a', '#4e1c1a', '#5e4040', '#a08078']);
    moon(['#4a1a1a', '#5c221e', '#a84430', '#c4603e']);
    for (const [x, y, s] of [
      [50, 60, 1.4],
      [280, 90, 1.2],
      [-150, 70, 1.4],
      [470, 70, 1.4],
    ])
      cloud('#2c121a', x, y, s);
    // the wall of the crater: two wings of spires, bare rock (Claudio: no trickles of lava)
    yield* layer((p) => {
      for (let x = X0 - 20; x < X1; x += int(r, 28, 40)) {
        const e = Math.abs(((((x + 30 + 190) % 380) + 380) % 380) - 190),
          h = 82 + (190 - Math.min(190, e)) * 0.66 + int(r, -10, 14);
        crag(p, r, x, 312, int(r, 28, 38), h, V2);
      }
    }, '#160a10');
    yield;
    yield* layer((p) => {
      for (let x = X0; x < X1; x += int(r, 40, 66)) crag(p, r, x, 312, int(r, 16, 26), int(r, 34, 62), V);
    }, '#12080e');
    yield;

    // under the living lava: what is seen when the backdrop stands still
    box('#8a2414', X0, 284, WIDE, 32);
    box('#e0641e', X0, 289, WIDE, 27);
    patches(r, '#ffc040', 40, 292, 303, 14, 40);
    patches(r, '#a83418', 24, 290, 302, 12, 30);
    field(r, ['#20121a', '#2c1a20', '#3a2428']);
    yield* trail(r, ['#180c12', '#362426', '#48322e', '#5e443a', '#7a5c48']);
    const mask = newMask();
    yield* layer(
      (p) => {
        rep((d) => {
          const m = d + 160;
          // the nest of burnt logs and bones
          p.ball(m, 320, 100, 17, [V[0]]);
          for (let i = 0; i < 34; i++) {
            const a = i / 33,
              x = m - 106 + a * 212,
              y = 312 - Math.sin(a * 3.14) * 6,
              bone = i % 4 === 0,
              ex = x + int(r, -22, 22),
              ey = y - int(r, 8, 20);
            p.limb(x, y + 8, 3, ex, ey, bone ? 2 : 1.6, bone ? B : dim(T_BARK, 0.34, amb));
            if (bone) p.ball(ex, ey, 2.8, 2.8, B);
          }
          hoard(p, r, m, G, amb);
          // the tangle in front: charred logs, long bones and embers
          const W = dim(T_BARK, 0.28, amb);
          for (let i = 0; i < 26; i++) {
            const x = m - 104 + i * 8,
              y = 322 + Math.sin((i / 25) * Math.PI) * 10 + int(r, -4, 4),
              bone = i % 6 === 2,
              ex = x + int(r, 20, 34) * (i % 2 ? 1 : -1),
              ey = y + int(r, -12, 4);
            p.limb(x, y, bone ? 2.4 : 3.6, ex, ey, bone ? 2 : 2.2, bone ? B : W);
            if (bone)
              for (const [a, b] of [
                [x, y],
                [ex, ey],
              ])
                p.ball(a, b, 3, 3, B);
            else {
              p.line(x, y, (x + ex) / 2, (y + ey) / 2, W[0]);
              if (i % 4 === 1) p.dot(ex, ey, '#ff9030', 2);
            }
          }
          coins(p, r, m - 95, 321, 95, 6, G, 34);
          coins(p, r, m + 95, 321, 95, 6, G, 34);
        });
      },
      K,
      400,
      (sheet) => {
        cutOut(mask, sheet);
        keepNest(sheet);
      },
    );
    yield;

    yield* layer(
      (p) => {
        rep((d) => {
          ribs(p, d + 70, 357, 0.95, B);
          for (const [x, w] of [
            [30, 20],
            [222, 16],
            [344, 22],
          ])
            coins(p, r, d + x, 357, w, 9, G, 40);
          PG(
            p,
            [
              [d + 206, 357],
              [d + 203, 346],
              [d + 210, 340],
              [d + 220, 342],
              [d + 222, 354],
            ],
            T_IRON,
          );
          p.line(d + 207, 348, d + 218, 348, K, 2);
          p.limb(d + 213, 341, 1.6, d + 218, 333, 0.6, dim(T_RED, 0.1, amb));
        });
        for (let i = 0; i < 18; i++)
          rock(p, int(r, X0, X1), int(r, 340, 359), int(r, 9, 16), int(r, 5, 10), V);
      },
      K,
      400,
      (sheet) => cutOut(mask, sheet),
    );
    lavaMask = mask;
  }

  return [
    { paint: slopes, live: slopesLive, glow: '255,90,30' },
    { paint: bridge, live: bridgeLive, glow: '255,90,30' },
    { paint: crater, live: craterLive, front: drawNest, glow: '255,90,30' },
  ];
})();
