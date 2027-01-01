// Pixel landscapes drawn on an integer grid. All texture is seeded.
export function paint(canvas, scene) {
  canvas.width = 216
  canvas.height = 80
  const g = canvas.getContext('2d')
  let seed = 76657 + scene
  const r = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
  const box = (x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
  }
  const dot = (x, y, c) => box(x, y, 1, 1, c)
  function disk(x, y, rx, ry, c) {
    for (let i = -ry; i <= ry; i++) {
      const dx = Math.round(Math.sqrt(1 - (i / ry) ** 2) * rx)
      box(x - dx, y + i, 2 * dx + 1, 1, c)
    }
  }
  function sky(stops) {
    const bg = g.createLinearGradient(0, 0, 0, 64)
    stops.forEach((c, i) => bg.addColorStop(i / (stops.length - 1), c))
    box(0, 0, 216, 80, bg)
  }
  function clouds(x, y, w, c, light) {
    for (let i = 0; i < 8; i++) {
      let dx = r(w),
        h = 2 + r(3) + Math.floor(6 * Math.sin((dx / w) * Math.PI))
      disk(x + dx, y - h + 2, h, h, c)
      disk(x + dx, y - h, h - 2, h - 1, light)
    }
    box(x - 7, y - 1, w + 15, 2, c)
    box(x - 12, y + 2, w / 2, 1, c)
    box(x + w + 10, y - 1, 4, 1, c)
  }
  function ridge(points, c, rough = 1) {
    const edge = []
    let noise = 0
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1],
        [x2, y2] = points[i]
      for (let x = x1; x < x2; x++) {
        noise = noise * 0.76 + (r(5) - 2) * rough * 0.34
        const y = Math.floor(y1 + ((y2 - y1) * (x - x1)) / (x2 - x1) + noise)
        box(x, y, 1, 88, c)
        edge[x] = y
      }
    }
    return edge
  }
  function pine(x, y, h, c, highlight) {
    box(x - 1, y - h + 2, 2, h, c)
    for (let j = 1; j < h - 2; j++) {
      let w = Math.round(j * 0.21 * (1 + (j % 5) / 8))
      box(x - w, y - h + j, w * 2 + 1, 1, c)
      if (highlight && r(3)) box(x - w, y - h + j, 1 + r(2), 1, highlight)
    }
  }
  function flock(x, y, c) {
    for (const [u, v] of [
      [0, 0],
      [6, 3],
      [14, -2],
      [18, 6],
    ]) {
      box(x + u, y + v, 2, 1, c)
      dot(x + u + 2, y + v + 1, c)
      box(x + u + 3, y + v, 2, 1, c)
    }
  }
  function sparkle(x, y, c) {
    box(x - 1, y, 3, 1, c)
    box(x, y - 2, 1, 5, c)
    dot(x, y, '#fff')
  }
  if (scene === 14) {
    // Velvet curtains, brass call bells and a score on the conductor's stand.
    const ink = '#211631'
    sky(['#171631', '#503154', '#e57e5a'])
    for (let x = 0; x < 216; x++) {
      const edge = Math.min(x, 215 - x)
      const h = Math.floor(8 + 21 * (1 - edge / 108) ** 3)
      box(x, 0, 1, h, ['#581b3c', '#962043', '#c23948', '#861b44'][Math.floor(x / 5) % 4])
      box(x, h, 1, 2, '#e69b50')
    }
    for (const x of [60, 92, 124, 156]) {
      disk(x, 35, 14, 14, '#ffcd6821')
      box(x - 1, 0, 2, 29, '#b96a44')
      disk(x, 42, 3, 3, '#ffae47')
      disk(x, 32, 8, 7, '#e5933b')
      box(x - 8, 32, 16, 8, '#e5933b')
      box(x - 6, 31, 4, 8, '#ffdf82')
      box(x + 4, 31, 4, 8, '#b45437')
      box(x - 11, 39, 22, 3, '#ffcf6a')
      sparkle(x - 5, 30, '#fff1b1')
    }
    for (let y = 0; y < 80; y++) {
      const w = Math.round(21 + (y - 50) ** 2 / 80)
      for (let x = 0; x < w; x++) {
        const c = y > 48 && y < 53 ? '#ffb953' : ['#4c1437','#831838','#b82b42','#811535'][Math.floor(x * 11 / w) % 4]
        box(x, y, 1, 1, c)
        box(215 - x, y, 1, 1, c)
      }
    }
    box(0, 66, 216, 14, ink)
    for (let x = 8; x < 216; x += 13) disk(x, 65, 2, 2, '#ffcf73')
    box(105, 52, 6, 28, '#a24c38')
    for (let x = -22; x <= 22; x++) {
      const y = 53 - Math.floor(Math.abs(x) / 6)
      box(108 + x, y, 1, 18, ink)
      if (x && Math.abs(x) < 21) {
        box(108 + x, y, 1, 15, x < 0 ? '#ffe1a1' : '#ffc378')
        for (let j = 3; j < 13; j += 3) if (Math.abs(x) < 18 && Math.abs(x) > 3) dot(108 + x, y + j, '#935447')
      }
    }
    return
  }
  if (scene === 13) {
    const ink = '#201931'
    sky(['#211930', '#843144', '#ed694c'])
    for (let y = 4; y < 62; y += 9) {
      box(0, y, 216, 1, '#401e34')
      for (let x = y % 2 ? 0 : 14; x < 216; x += 28) box(x, y, 1, 9, '#401e34')
    }
    // Safelight and drying prints
    disk(45, 32, 33, 30, '#ff58343b')
    disk(45, 32, 20, 19, '#ff69354d')
    box(43, 0, 4, 18, ink)
    disk(45, 24, 8, 7, '#ffe091')
    for (let j = 0; j < 12; j++) box(39 - j, 13 + j, 12 + 2 * j, 1, ink)
    for (let x = 68; x < 216; x++) dot(x, 16 - ((x - 137) / 24) ** 2, ink)
    for (const x of [80, 115, 150, 185]) {
      const y = Math.floor(16 - ((x - 137) / 24) ** 2)
      box(x, y + 2, 25, 30, ink)
      box(x, y, 24, 30, '#ffba89')
      box(x + 2, y + 2, 20, 23, '#a4404b')
      disk(x + 7, y + 9, 3, 3, '#ffce87')
      for (let j = 0; j < 20; j++) {
        const h = Math.round(7 + 5 * Math.sin(j / 4 + x))
        box(x + 2 + j, y + 25 - h, 1, h, '#48213c')
      }
      box(x + 10, y - 4, 4, 10, '#9b513f')
      box(x + 10, y - 4, 2, 9, '#ff9551')
    }
    box(0, 61, 216, 19, ink)
    box(0, 61, 216, 2, '#ffa561')
    box(20, 42, 45, 27, ink)
    box(27, 38, 11, 4, '#34223d')
    box(21, 43, 43, 6, '#ffae7b')
    box(23, 44, 10, 4, '#59304a')
    for (const [radius, color] of [[13, ink], [11, '#d36a5e'], [9, ink], [6, '#59304a']])
      disk(48, 56, radius, radius, color)
    sparkle(46, 53, '#ffd498')
    box(91, 56, 90, 17, ink)
    for (let i = 92; i < 181; i += 4) {
      box(i, 57, 2, 2, '#ffbd83')
      box(i, 70, 2, 2, '#ffbd83')
    }
    for (let i = 93; i < 180; i += 15) box(i, 60, 12, 9, '#a94b48')
    return
  }
  if (scene === 0) {
    sky(['#469ffc', '#81d6ff', '#e5fcff'])
    for (const [x, y, w] of [
      [-5, 23, 40],
      [42, 29, 14],
      [83, 18, 23],
      [161, 20, 43],
      [125, 32, 27],
      [3, 36, 35],
    ])
      clouds(x, y, w, '#d9f4ff', '#fffef5')
    flock(115, 10, '#4274a0')
    ridge(
      [
        [0, 34],
        [32, 18],
        [63, 40],
        [93, 22],
        [123, 44],
        [165, 24],
        [216, 38],
      ],
      '#76bce1',
    )
    for (const [x, y, w] of [
      [26, 25, 42],
      [94, 26, 42],
      [145, 17, 53],
      [183, 24, 50],
      [65, 11, 53],
    ]) {
      const edge = ridge(
        [
          [x - w, 57],
          [x, y],
          [x + w, 57],
        ],
        '#4c95c6',
        1.45,
      )
      for (let i = x - w; i < x + w; i++) {
        const a = edge[i],
          lit = i < x
        const snow = y + 6 + r(5) + Math.floor(2 * Math.cos(i * 0.5))
        if (lit) box(i, a, 1, Math.max(2, 50 - a - r(6)), '#78bad9')
        if (a < snow) box(i, a, 1, snow - a, lit ? '#f5ffff' : '#bde8ff')
        if (a < y + 8 && r(2)) box(i, a + 4, 1, r(8), lit ? '#ebfcff' : '#b9e1fd')
      }
    }
    ridge(
      [
        [0, 32],
        [34, 43],
        [64, 34],
        [115, 52],
        [152, 35],
        [190, 46],
        [216, 26],
      ],
      '#368e94',
    )
    const hills = ridge(
      [
        [0, 32],
        [65, 49],
        [112, 58],
        [177, 40],
        [216, 33],
      ],
      '#36865a',
    )
    for (let i = 0; i < 216; i += 2) pine(i, hills[i] + 3, 5 + r(8), '#287969', '#45986a')
    box(0, 55, 216, 25, '#41c3e4')
    for (let i = 0; i < 160; i++) box(r(216), 55 + r(23), r(9), 1, ['#92edee', '#2dadd6', '#effffd'][r(3)])
    const meadow = ridge(
      [
        [0, 42],
        [46, 50],
        [93, 58],
        [65, 62],
        [60, 65],
        [96, 73],
        [136, 80],
        [172, 60],
        [216, 52],
      ],
      '#80c542',
      0.55,
    )
    for (let y = 55; y <= 76; y++) {
      const x = 111 + Math.round(Math.sin((y - 55) * 0.27) * 19)
      const w = 3 + Math.floor((y - 55) * 0.72)
      box(x - w - 4, y, 2 * w + 8, 2, '#d0e87a')
      box(x - w, y, 2 * w, 2, '#43bde2')
      box(x - w + 1, y, r(w) + 1, 1, '#b0f3ff')
    }
    for (let i = 0; i < 216; i++) {
      const y = meadow[i]
      if (y < 71) box(i, y, 1, 3 + r(4), '#b3df47')
    }
    for (let i = 0; i < 300; i++) {
      const x = r(2) ? r(73) : 144 + r(72)
      box(x, meadow[x] + r(18), 1 + r(4), 1, ['#53ad3c', '#cfe947', '#e1ed72'][r(3)])
    }
    for (const x of [8, 19, 26, 33, 43, 162, 171, 186, 190, 203, 211])
      pine(x, meadow[x] + 5, 10 + r(18), '#116c4c', '#369849')
    for (const [x, y, h] of [
      [0, 69, 47],
      [13, 69, 35],
      [192, 68, 37],
      [206, 67, 46],
      [215, 70, 38],
      [35, 70, 19],
    ])
      pine(x, y, h, '#095449', '#14814d')
    ridge(
      [
        [0, 61],
        [49, 69],
        [97, 79],
        [146, 76],
        [216, 58],
      ],
      '#247d40',
    )
    for (let i = 0; i < 220; i++) {
      const x = r(216),
        y = 81 - Math.floor(Math.abs(x - 108) / 6) + r(14)
      disk(x, y, 2 + r(3), 1 + r(3), ['#3e9a33', '#147345', '#095941', '#61af29'][r(4)])
      if (i % 3 === 0) box(x, y - 3, 2, 2, ['#fff9eb', '#ffce29', '#ff8764'][r(3)])
    }
  }
  if (scene === 1) {
    sky(['#ff8957', '#ffbc63', '#fff395'])
    disk(131, 31, 24, 24, '#ffdb7380')
    disk(131, 31, 19, 19, '#ffe880')
    disk(131, 31, 16, 16, '#fff9bf')
    for (let i = 0; i < 36; i++) box(r(216), 9 + r(32), 4 + r(26), 1, r(2) ? '#ffe58499' : '#ff9a5170')
    for (const [x, y, w] of [
      [0, 23, 34],
      [81, 17, 14],
      [163, 11, 36],
      [116, 40, 28],
    ]) {
      box(x, y, w, 2, '#ffdb84')
      box(x + 7, y - 2, w * 0.57, 2, '#ffdb84')
      box(x - 8, y, w * 0.68, 1, '#ffe6a2')
    }
    flock(95, 20, '#b55438')
    ridge(
      [
        [0, 30],
        [42, 36],
        [72, 51],
        [96, 40],
        [121, 47],
        [168, 33],
        [216, 38],
      ],
      '#f69449',
    )
    function butte(x, y, w, h, base, side, light) {
      for (let j = 0; j < h; j++) {
        let k = Math.floor(w / 2) + Math.floor(j * 0.09) + Math.max(0, j - Math.floor(h * 0.61))
        if (j < 3) k++
        box(x - k, y + j, k * 2, 1, base)
        box(x - k, y + j, k * 0.88, 1, side)
        box(x + k - 3, y + j, 3, 1, light)
        if (j === 3 || j === 8 || j === h - 6) box(x - k, y + j, k * 2, 1, side)
      }
      for (let i = 0; i < 9; i++)
        box(x - w / 2 + r(w), y + 4, 1 + r(2), r(h - 4), i % 2 ? side + '99' : light + '77')
      box(x - w / 2 - 1, y, w + 2, 1, light)
    }
    butte(86, 34, 8, 21, '#ef8242', '#e87538', '#ffa14a')
    butte(158, 26, 9, 28, '#eb7036', '#da5c34', '#ff9947')
    butte(171, 30, 12, 22, '#ed7236', '#d85b33', '#ff9b4a')
    butte(48, 18, 21, 38, '#dc5530', '#b7412d', '#ff873b')
    butte(65, 29, 7, 29, '#eb6630', '#c94629', '#ff8640')
    butte(207, 14, 28, 43, '#c74e2e', '#a43e32', '#ff7938')
    ridge(
      [
        [0, 54],
        [32, 48],
        [109, 57],
        [153, 48],
        [216, 52],
      ],
      '#fc993d',
      0.35,
    )
    ridge(
      [
        [0, 56],
        [69, 62],
        [115, 55],
        [167, 60],
        [216, 53],
      ],
      '#ffc159',
      0.17,
    )
    ridge(
      [
        [0, 55],
        [42, 59],
        [97, 68],
        [167, 57],
        [216, 56],
      ],
      '#ec692d',
      0.18,
    )
    ridge(
      [
        [0, 65],
        [54, 63],
        [100, 72],
        [159, 64],
        [216, 66],
      ],
      '#ff9740',
      0.25,
    )
    for (let i = 0; i < 100; i++)
      box(r(216), 53 + r(22), 1 + r(6), 1, ['#ffe17e', '#cb5024', '#ffb243'][r(3)])
    function cactus(x, y, h, c) {
      const w = Math.ceil(h / 8)
      box(x, y - h, w, h, c)
      box(x + 1, y - h - 1, w - 2, 1, c)
      for (let i of [-1, 1]) {
        const a = y - h * 0.5 + i * 2,
          b = x + i * w * 1.8
        box(Math.min(b, x), a, w * 2.5, w - 1, c)
        box(b, a - h * 0.26, w - 1, h * 0.3, c)
      }
    }
    for (let x of [7, 59, 74, 151, 190]) cactus(x, 57 + r(8), 11, '#a8442a')
    ridge(
      [
        [0, 58],
        [66, 73],
        [120, 81],
        [177, 66],
        [216, 60],
      ],
      '#983525',
    )
    ridge(
      [
        [0, 63],
        [67, 78],
        [99, 81],
        [167, 77],
        [216, 59],
      ],
      '#5a2630',
    )
    cactus(26, 70, 36, '#572433')
    cactus(41, 72, 19, '#742632')
    cactus(177, 73, 26, '#572330')
    cactus(203, 69, 38, '#4c2133')
    for (let i = 0; i < 39; i++) {
      const x = r(216)
      disk(x, 83 - Math.floor(Math.abs(x - 104) / 6) + r(7), r(6) + 2, r(4) + 1, '#452134')
    }
  }
  if (scene === 2) {
    sky(['#403299', '#8951d9', '#d67bf0', '#ffabd3'])
    for (let i = 0; i < 105; i++) dot(r(216), r(45), r(2) ? '#f0bdff' : '#fff')
    for (let [x, y] of [
      [29, 23],
      [63, 9],
      [104, 22],
      [158, 9],
      [180, 22],
      [199, 14],
      [89, 34],
    ])
      sparkle(x, y, '#fff6cf')
    disk(80, 21, 18, 18, '#ffbff329')
    disk(80, 21, 13, 13, '#ffc8ff50')
    for (let y = -11; y <= 11; y++)
      for (let x = -11; x <= 11; x++)
        if (x * x + y * y < 120 && (x - 5) ** 2 + (y + 5) ** 2 > 98) dot(80 + x, 21 + y, '#fff6cf')
    for (let i = 0; i < 24; i++) box(r(216), 30 + r(18), r(33) + 3, 1 + r(2), '#ffb3fb55')
    ridge(
      [
        [0, 37],
        [31, 28],
        [49, 44],
        [63, 35],
        [98, 55],
        [134, 29],
        [149, 44],
        [185, 25],
        [216, 40],
      ],
      '#9959c9',
    )
    ridge(
      [
        [0, 39],
        [29, 45],
        [45, 33],
        [69, 51],
        [99, 56],
        [165, 44],
        [191, 32],
        [216, 30],
      ],
      '#6b44ae',
    )
    const deep = ridge(
      [
        [0, 31],
        [53, 53],
        [92, 58],
        [119, 48],
        [149, 42],
        [175, 48],
        [216, 28],
      ],
      '#49348a',
    )
    for (let i = 0; i < 216; i += 2) pine(i, deep[i] + 4, r(8) + 5, '#48317e')
    function tower(x, base, h, w) {
      const top = base - h
      box(x - w, top, 2 * w + 1, h, '#2b215e')
      box(x - w, top, w - 1, h, '#533492')
      for (let j = 0; j < w * 2 + 5; j++) {
        const k = Math.floor(j * 0.48)
        box(x - k, top - w * 2 - 4 + j, k * 2 + 1, 1, '#261950')
        box(x - k, top - w * 2 - 4 + j, k, 1, '#452375')
      }
      box(x, top - w * 2 - 9, 1, 8, '#21144f')
      box(x + 1, top - w * 2 - 9, 4, 2, '#ff76be')
      for (let i = 3; i < h - 1; i += 5)
        for (let j = 1 - w; j < w; j += 3) if (r(3)) box(x + j, top + i, 1, 2, r(2) ? '#ffb574' : '#fff7ad')
    }
    tower(142, 43, 22, 5)
    tower(128, 48, 15, 4)
    tower(155, 47, 15, 4)
    box(124, 39, 33, 10, '#281a54')
    tower(135, 47, 12, 4)
    tower(147, 49, 14, 3)
    tower(118, 49, 8, 2)
    tower(163, 50, 10, 2)
    ridge(
      [
        [0, 48],
        [74, 64],
        [108, 50],
        [125, 46],
        [157, 44],
        [171, 49],
        [211, 39],
        [216, 42],
      ],
      '#302265',
    )
    box(0, 59, 216, 25, '#8950c5')
    for (let i = 0; i < 330; i++) {
      const x = r(216)
      box(x, 59 + r(21), r(9) + 2, 1, Math.abs(x - 79) < r(19) ? '#ffcaf7' : r(2) ? '#c979e8' : '#6845b6')
    }
    for (const x of [0, 7, 17, 24, 30, 39, 44, 49, 53, 161, 171, 175, 184, 189, 196, 201, 211, 215])
      pine(x, 73 - r(7), 10 + r(14) + Math.abs(x - 106) * 0.19, '#221950', '#352374')
    ridge(
      [
        [0, 50],
        [37, 65],
        [85, 81],
        [116, 81],
        [164, 69],
        [216, 59],
      ],
      '#191844',
    )
    for (let i = 0; i < 100; i++) {
      const x = r(216),
        y = 87 - Math.abs(x - 104) / 4 + r(9)
      disk(x, y, 3, 2, r(2) ? '#2c1961' : '#482384')
      if (i % 3 === 1) dot(x, y - 2, '#fdaaff')
    }
  }
  if (scene === 3) {
    sky(['#0b1948', '#174b88', '#128fa6', '#93f6de'])
    for (let x = 0; x < 216; x++) {
      const y = 26 + Math.sin(x / 21) * 8 + Math.cos(x / 13) * 5
      const h = 12 + r(10) + Math.round(6 * Math.cos(x / 9))
      for (let j = 0; j < h; j++) {
        g.globalAlpha = (1 - j / h) * 0.81
        box(x, y - j, 1, 1, j < 3 ? '#a2ffbd' : j < 9 ? '#21feb0' : '#27c6d8')
      }
      g.globalAlpha = 1
    }
    for (let i = 0; i < 106; i++) dot(r(216), r(40), '#d2fffb')
    for (const [x, y] of [
      [64, 18],
      [172, 10],
      [125, 27],
    ]) {
      box(x - 1, y, 3, 1, '#fff')
      box(x, y - 2, 1, 5, '#fff')
    }
    const snow = ridge(
      [
        [0, 39],
        [25, 48],
        [66, 29],
        [98, 49],
        [118, 39],
        [142, 52],
        [184, 30],
        [216, 45],
      ],
      '#416ca1',
    )
    for (let x = 0; x < 216; x++) box(x, snow[x], 1, Math.max(1, (48 - snow[x]) / 2 + r(3)), '#cffaff')
    ridge(
      [
        [0, 42],
        [62, 52],
        [100, 46],
        [130, 55],
        [174, 49],
        [216, 38],
      ],
      '#23446f',
    )
    box(0, 54, 216, 26, '#2387ad')
    for (let j = 0; j < 240; j++)
      box(r(216), 54 + r(26), 2 + r(12), 1, ['#58d4db', '#3bbcc2', '#225388'][r(3)])
    ridge(
      [
        [0, 55],
        [60, 65],
        [94, 81],
        [143, 76],
        [216, 48],
      ],
      '#112b52',
    )
    for (const x of [8, 18, 22, 32, 36, 45, 55, 178, 188, 191, 201, 211])
      pine(x, 69 - r(6), 12 + r(17), '#10244a', '#37709a')
    for (const x of [72, 146]) {
      box(x - 6, 39, 13, 20, '#16305b')
      box(x - 7, 38, 15, 3, '#cffbff')
      box(x - 4, 31, 9, 7, '#193568')
      box(x - 2, 32, 5, 5, '#ffdb83')
      box(x - 5, 30, 11, 2, '#81e1f1')
      box(x, 23, 1, 7, '#102146')
      dot(x, 22, '#ffb368')
      for (let j = 0; j < 3; j++) box(x - 4, 43 + j * 5, 3, 2, '#ffa661')
      for (let j = 0; j < 13; j++) box(x - r(5), 59 + r(8), r(8) + 1, 1, '#ffce80')
    }
    for (let i = 0; i <= 74; i++) {
      const y = 40 + Math.round((i * (74 - i)) / 135)
      box(72 + i, y, 1, 2, '#142453')
      if (i % 6 === 0) box(72 + i, y + 1, 2, 2, '#fff098')
    }
  }
  if (scene === 4) {
    sky(['#25368a', '#8877cb', '#ff9d87', '#ffe7a1'])
    disk(146, 34, 13, 13, '#fff4ba')
    clouds(80, 23, 27, '#ffab9e', '#ffe1ba')
    clouds(164, 14, 34, '#e795ab', '#ffd0b2')
    ridge(
      [
        [0, 38],
        [30, 32],
        [76, 45],
        [107, 37],
        [130, 46],
        [164, 46],
        [198, 33],
        [216, 37],
      ],
      '#66519c',
    )
    box(0, 47, 216, 33, '#265799')
    for (let j = 0; j < 460; j++) {
      const x = r(216),
        y = 47 + r(34)
      box(
        x,
        y,
        2 + r(10),
        1,
        Math.abs(x - 144) < r(5 + y - 45) ? '#ffb278' : ['#368ac2', '#41b5cb', '#364a99'][r(3)],
      )
    }
    ridge(
      [
        [0, 36],
        [34, 39],
        [59, 41],
        [100, 62],
        [216, 95],
      ],
      '#162854',
    )
    for (let y = 15; y < 45; y++) {
      const w = 4 + Math.floor((y - 15) / 9)
      box(53 - w, y, 2 * w, 1, Math.floor(y / 6) % 2 ? '#db4c60' : '#fff2cf')
      box(53 + w - 3, y, 3, 1, Math.floor(y / 6) % 2 ? '#a43b5d' : '#beaace')
    }
    box(46, 14, 14, 2, '#172657')
    box(48, 8, 10, 6, '#342350')
    box(50, 9, 6, 4, '#ffed81')
    for (let j = 0; j < 6; j++) box(47 + j, 8 - j, 12 - 2 * j, 1, '#ad374a')
    for (const x of [6, 13, 22, 26, 32, 39, 75, 81]) pine(x, 47, r(14) + 9, '#192450', '#34326a')
    for (const [x, y] of [
      [102, 59],
      [170, 67],
    ]) {
      box(x + 6, y - 5, 11, 5, '#fff2bf')
      box(x + 12, y - 10, 1, 6, '#1a2752')
      box(x + 13, y - 10, 5, 3, '#ff7842')
      box(x + 8, y - 4, 7, 2, '#235a8d')
      for (let j = 0; j < 5; j++) box(x + j, y + j, 24 - 2 * j, 1, j < 2 ? '#ff6245' : '#21214c')
      box(x - 6, y + 5, 31, 1, '#c5fff5')
      box(x - 12, y + 4, 8, 1, '#c5fff5')
    }
  }
  if (scene === 5) {
    sky(['#193365', '#7058aa', '#ef9c9e', '#ffeec1'])
    disk(156, 22, 10, 10, '#fff5cc')
    for (let i = 0; i < 65; i++) dot(r(216), r(24), '#ffefdc')
    clouds(92, 26, 21, '#e69da9', '#ffc6b8')
    ridge(
      [
        [0, 33],
        [27, 45],
        [59, 37],
        [84, 46],
        [106, 34],
        [148, 49],
        [173, 41],
        [202, 36],
        [216, 44],
      ],
      '#644886',
    )
    box(0, 48, 216, 32, '#285895')
    for (let i = 0; i < 420; i++) {
      const x = r(216),
        y = 48 + r(33)
      box(x, y, 2 + r(8), 1, Math.abs(x - 154) < r(y - 36) ? '#ffc6a2' : r(2) ? '#753d91' : '#478aba')
    }
    for (const [x, y] of [
      [28, 28],
      [80, 26],
      [54, 17],
    ]) {
      box(x, y, 34, 50 - y, '#492547')
      for (let j = 0; j < 9; j++) box(x - 4 + 2 * j, y - j, 42 - 4 * j, 1, j === 0 ? '#f29a67' : '#291f4b')
      for (let yy = y + 4; yy < 48; yy += 9)
        for (let xx = x + 3; xx < x + 31; xx += 8) {
          box(xx, yy, 5, 6, '#fc9257')
          box(xx, yy, 4, 4, '#fff2a2')
          box(xx + 2, yy, 1, 6, '#90515a')
        }
    }
    for (const x of [7, 19, 30, 112, 119, 192, 205, 214]) pine(x, 55, 15 + r(22), '#181b40', '#383070')
    box(0, 50, 123, 6, '#211735')
    box(0, 50, 123, 1, '#d07d52')
    for (let x = 2; x < 120; x += 12) box(x, 56, 3, 9, '#221835')
    for (let i = 0; i < 46; i++) box(r(96) + 24, 56 + r(14), 2 + r(4), 1, '#ec8052')
    box(0, 69, 140, 12, '#2e1933')
    for (let y = 69; y < 80; y += 4) box(0, y, 140, 1, '#925059')
    for (const [x, y] of [
      [44, 58],
      [64, 58],
      [53, 46],
      [102, 58],
    ]) {
      box(x, y, 18, 12, '#a3563c')
      box(x, y, 16, 10, '#ea9248')
      box(x + 2, y, 2, 11, '#593354')
      box(x + 12, y, 2, 11, '#593354')
      box(x + 6, y + 3, 4, 3, '#fff7c3')
    }
  }

  if (scene === 6) {
    sky(['#101b51', '#31519c', '#cf83a3', '#ffc486'])
    for (let i = 0; i < 65; i++) dot(r(216), r(30), '#fff7d9')
    disk(81, 20, 9, 9, '#fff3c7')
    clouds(48, 27, 31, '#8276ba', '#bba9d5')
    ridge(
      [
        [0, 39],
        [48, 45],
        [75, 37],
        [110, 47],
        [164, 30],
        [216, 42],
      ],
      '#625d99',
    )
    box(0, 47, 216, 33, '#364984')
    for (let i = 0; i < 220; i++) {
      const x = r(216)
      box(x, 47 + r(33), 2 + r(12), 1, Math.abs(x - 78) < 11 ? '#ffba91' : '#546da0')
    }
    for (let y = 0; y < 24; y++) {
      const w = 4 + Math.floor(y / 7)
      box(138 - w, 21 + y, 2 * w, 1, y % 12 < 6 ? '#ffe4c8' : '#c84457')
      box(138 + w - 3, 21 + y, 3, 1, y % 12 < 6 ? '#9587ab' : '#832e57')
    }
    for (let x = 0; x < 139; x++)
      box(x, 16 - Math.floor((139 - x) / 14), 1, 4 + Math.floor((139 - x) / 7), '#fff0ad45')
    box(133, 14, 10, 7, '#241e46')
    box(134, 15, 7, 5, '#ffef99')
    box(131, 21, 14, 2, '#241e46')
    for (let j = 0; j < 7; j++) box(131 + j, 14 - j, 15 - 2 * j, 1, '#291f4b')
    ridge(
      [
        [0, 78],
        [58, 85],
        [102, 63],
        [130, 44],
        [158, 43],
        [216, 52],
      ],
      '#28244e',
    )
    for (const x of [155, 162, 169, 180, 193, 200]) pine(x, 50, 10 + r(14), '#171932', '#303461')
    for (let j = 0; j < 4; j++) box(88 + j, 56 + j, 21 - 2 * j, 1, '#131932')
    box(93, 52, 10, 4, '#fff4b1')
    box(92, 51, 12, 1, '#202041')
  }

  if (scene === 7) {
    sky(['#182950', '#36669b', '#80ccc7', '#e2fafa'])
    for (let i = 0; i < 90; i++) dot(r(216), r(35), '#b5f6ff')
    disk(137, 18, 10, 10, '#fff8d6')
    ridge(
      [
        [0, 34],
        [40, 10],
        [65, 34],
        [90, 17],
        [119, 40],
        [168, 24],
        [216, 35],
      ],
      '#cbf4fc',
    )
    ridge(
      [
        [0, 37],
        [40, 18],
        [66, 38],
        [90, 25],
        [120, 44],
        [168, 30],
        [216, 40],
      ],
      '#6092bd',
    )
    ridge(
      [
        [0, 40],
        [47, 34],
        [100, 53],
        [165, 37],
        [216, 45],
      ],
      '#326488',
    )
    ridge(
      [
        [0, 46],
        [48, 42],
        [110, 59],
        [160, 46],
        [216, 52],
      ],
      '#ddf8fc',
    )
    for (const [x, y] of [
      [50, 43],
      [79, 51],
      [108, 56],
      [137, 50],
      [166, 45],
    ]) {
      disk(x, y, 10, 2, '#96ccde')
      for (let j = 0; j < 14; j++)
        box(x - 5 + Math.floor(j / 5), y - j, 11 - 2 * Math.floor(j / 5), 1, '#263859')
      disk(x, y - 18, 10, 10, '#ffbe5833')
      box(x - 5, y - 14, 11, 2, '#192c52')
      box(x - 3, y - 21, 7, 7, '#ffa742')
      box(x - 2, y - 20, 5, 5, '#fff8ba')
      box(x - 5, y - 22, 11, 2, '#1a3356')
      box(x - 2, y - 24, 5, 2, '#cdf3ff')
    }
    ridge(
      [
        [0, 50],
        [78, 73],
        [135, 66],
        [216, 56],
      ],
      '#25476a',
    )
    for (let x = 0; x < 216; x += 5)
      pine(x, 79, 10 + r(15) + Math.max(0, 60 - Math.min(x, 216 - x)) * 0.55, '#122949', '#39779a')
  }

  if (scene === 8) {
    sky(['#151547', '#494392', '#bd78b0', '#ffbe82'])
    for (let i = 0; i < 85; i++) dot(r(216), r(35), '#fcf5dc')
    disk(121, 18, 12, 12, '#fff2b8')
    disk(126, 15, 11, 11, '#51448c')
    ridge(
      [
        [0, 30],
        [39, 19],
        [79, 41],
        [96, 35],
        [113, 40],
        [154, 22],
        [175, 35],
        [216, 18],
      ],
      '#51437b',
    )
    ridge(
      [
        [0, 28],
        [40, 39],
        [77, 34],
        [101, 44],
        [147, 40],
        [187, 28],
        [216, 34],
      ],
      '#292957',
    )
    box(0, 42, 216, 38, '#353975')
    for (let i = 0; i < 300; i++) {
      const x = r(216)
      box(x, 42 + r(38), 1 + r(10), 1, Math.abs(x - 115) < r(25) ? '#ed99a1' : '#565790')
    }
    for (let i = 0; i < 12; i++) {
      const x = Math.round(108 + 63 * Math.cos((i * Math.PI) / 6)),
        y = Math.round(59 + 12 * Math.sin((i * Math.PI) / 6))
      const lit = [1, 5, 9].includes(i)
      if (lit) {
        disk(x, y - 5, 10, 10, '#ffbd502c')
        for (let j = 0; j < 8; j++) box(x - 3 + r(4), y + j, 2 + r(4), 1, '#ffae55')
      }
      box(x - 5, y - 2, 11, 2, '#14173e')
      box(x - 3, y - 8, 7, 6, lit ? '#ff892c' : '#242450')
      box(x - 2, y - 7, 5, 4, lit ? '#fffac6' : '#6a70a5')
      box(x - 4, y - 9, 9, 1, '#181944')
      box(x - 2, y - 10, 5, 1, '#181944')
    }
    for (const x of [10, 19, 28, 35, 181, 188, 202, 211]) pine(x, 75, 18 + r(27), '#151532', '#28245b')
    ridge(
      [
        [0, 55],
        [40, 74],
        [90, 86],
        [150, 80],
        [216, 60],
      ],
      '#141531',
    )
  }

  if (scene === 9) {
    sky(['#287fba', '#74cdd6', '#fbdc9c', '#ffb887'])
    disk(86, 23, 13, 13, '#fff6c7')
    clouds(32, 17, 29, '#a1d5e1', '#fffcdf')
    clouds(151, 12, 33, '#a1d5e1', '#fffcdf')
    ridge(
      [
        [0, 38],
        [46, 24],
        [80, 48],
        [125, 14],
        [148, 34],
        [177, 18],
        [216, 46],
      ],
      '#ebfaff',
    )
    ridge(
      [
        [0, 41],
        [46, 30],
        [80, 55],
        [125, 21],
        [148, 42],
        [177, 26],
        [216, 51],
      ],
      '#598eae',
    )
    ridge(
      [
        [0, 38],
        [57, 49],
        [93, 39],
        [126, 57],
        [181, 33],
        [216, 49],
      ],
      '#376b88',
    )
    for (let x = 0; x < 220; x += 25) clouds(x, 52 + r(5), 27, '#aad5de', '#f9faf0')
    ridge(
      [
        [0, 45],
        [54, 52],
        [100, 82],
        [151, 60],
        [216, 43],
      ],
      '#194957',
    )
    for (const x of [14, 27, 44, 51, 161, 173, 190, 203]) pine(x, 65, 17 + r(25), '#123845', '#318378')
    for (let j = 0; j < 4; j++) {
      const x = 73 + j * 22,
        y = 60 - j * 10
      box(x, y, 18, 4, '#664939')
      box(x, y, 18, 1, '#ffd279')
      box(x + 3, y + 4, 2, 80 - y, '#364255')
      box(x + 13, y + 4, 2, 80 - y, '#364255')
      if (j < 3) for (let i = 0; i < 5; i++) box(x + 15 + i * 2, y - 2 * i, 4, 2, '#c98c52')
    }
    box(146, 15, 2, 15, '#45334b')
    for (let i = 0; i < 10; i++) box(148 + i, 15 + Math.floor(i / 3), 1, 7 - Math.floor(i / 2), '#ef553c')
    ridge(
      [
        [0, 60],
        [66, 70],
        [105, 83],
        [163, 68],
        [216, 54],
      ],
      '#112f44',
    )
  }

  if (scene === 10) {
    sky(['#221851', '#734986', '#eb7992', '#ffd88b'])
    for (let i = 0; i < 95; i++) dot(r(216), r(34), '#ffe4af')
    disk(138, 36, 13, 13, '#ffefb0')
    for (let i = 0; i < 3; i++) {
      const colors = ['#54efe1', '#ffd86e', '#ff87b9']
      for (let x = 0; x < 216; x++) {
        const y = 10 + i * 6 + Math.sin(x / 27 + i * 0.4) * 5 + x * 0.016
        box(x, y - 5, 1, 8, colors[i] + '30')
        box(x, y, 1, 2, colors[i])
      }
    }
    ridge(
      [
        [0, 25],
        [48, 40],
        [75, 29],
        [113, 46],
        [159, 40],
        [182, 28],
        [216, 34],
      ],
      '#7b437a',
    )
    ridge(
      [
        [0, 28],
        [51, 45],
        [81, 38],
        [122, 50],
        [178, 42],
        [216, 25],
      ],
      '#422d69',
    )
    box(0, 48, 216, 32, '#513676')
    for (let i = 0; i < 390; i++) {
      const x = r(216),
        y = 48 + r(32)
      box(x, y, 1 + r(9), 1, Math.abs(x - 135) < r(25) ? '#ffd084' : ['#8b5e9a', '#ff89a7', '#5a93b1'][r(3)])
    }
    ridge(
      [
        [0, 39],
        [48, 59],
        [89, 69],
        [121, 87],
        [168, 73],
        [216, 47],
      ],
      '#221d48',
    )
    for (const x of [15, 28, 36, 49, 61, 179, 186, 198, 210]) pine(x, 65, 13 + r(26), '#171636', '#3a2955')
    box(72, 45, 3, 24, '#171636')
    box(68, 44, 11, 4, '#191740')
    box(69, 38, 9, 6, '#ffbc62')
    box(71, 39, 5, 4, '#fff4be')
    for (let j = 0; j < 6; j++) box(67 + j, 37 - j, 13 - 2 * j, 1, '#171636')
  }

  if(scene===11){
    sky(['#250e44','#932256','#fb655c','#ffcd86'])
    disk(118,34,22,22,'#ffcb81')
    for(let i=0;i<80;i++)dot(r(216),r(35),'#ffd9ae')
    ridge([[0,30],[42,42],[61,32],[87,51],[146,48],[182,32],[216,43]],'#ae3653')
    ridge([[0,43],[67,53],[144,59],[177,42],[216,53]],'#722246')
    for(let x=0;x<216;x+=5)box(x,56+r(6),10,2,'#d4495f')
    const towers=[[56,32,'#56ebf2'],[108,18,'#ffde7b'],[158,38,'#ff80c7']]
    for(let x=56;x<158;x++){
      const t=x<108?0:1
      const f=(x-towers[t][0])/(towers[t+1][0]-towers[t][0])
      box(x,towers[t][1]*(1-f)+towers[t+1][1]*f+9*Math.sin(Math.PI*f),1,2,'#fff0c6')
    }
    for(const [x,y,c] of towers){
      for(let j=y+6;j<74;j++){
        const w=3+Math.floor((j-y)/9)
        box(x-w,j,2*w+1,1,'#291738')
        if(j%7===0)box(x-w-2,j,2*w+5,2,'#4d1637')
        if(j%9<4)box(x-1,j,2,1,c)
      }
      disk(x,y,11,11,c+'44')
      disk(x,y,6,6,'#361531')
      disk(x,y,4,4,c)
      disk(x,y,2,2,'#fffce7')
    }
    ridge([[0,42],[36,58],[79,71],[137,64],[184,58],[216,32]],'#271330')
    for(let i=0;i<55;i++)box(r(216),71+r(8),1+r(4),1,'#8a274b')
  }

  if (scene === 12) {
    sky(['#073757', '#087f93', '#50dfc9', '#ffefae'])
    disk(123, 27, 18, 18, '#98ffdf44')
    disk(123, 27, 13, 13, '#ffefba')
    for (let i = 0; i < 62; i++) dot(r(216), r(30), '#b5fff1')
    ridge([[0, 31], [47, 43], [81, 29], [124, 55], [176, 32], [216, 48]], '#288e94')
    ridge([[0, 36], [64, 50], [85, 45], [124, 62], [174, 43], [216, 37]], '#136479')
    box(0, 55, 216, 25, '#13879b')
    for (let i = 0; i < 160; i++) {
      const x = r(216)
      box(x, 55 + r(25), r(10) + 1, 1, Math.abs(x - 119) < 15 ? '#ffebac' : '#58d9d1')
    }
    for (const [x, y] of [[32, 20], [45, 31], [58, 40], [74, 49], [155, 44], [168, 29], [181, 19]]) {
      box(x, y, 10, 65 - y, '#073755')
      box(x + 7, y, 3, 65 - y, '#126279')
      box(x - 1, y, 12, 2, '#8fffe6')
      box(x + 3, y + 4, 2, 58 - y, '#37cccd')
      disk(x + 4, y - 4, 2, 2, '#fff5c1')
      box(x - 3, 65, 17, 1, '#8dfff5')
    }
    for (let x = 36; x < 186; x++) {
      const y = 16 + 28 * Math.sin((x - 36) * Math.PI / 150) + 3 * Math.sin((x - 36) * Math.PI / 15)
      dot(x, y, '#fffadc')
      if (x % 15 === 6) disk(x, Math.floor(y), 1, 1, '#fffadc')
    }
    ridge([[0, 34], [24, 56], [48, 72], [87, 82], [133, 83], [186, 67], [216, 35]], '#072941')
  }
}
