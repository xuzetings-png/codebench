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
}
