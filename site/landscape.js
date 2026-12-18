// Original seeded landscape. The skyline is decorative, not a reconstruction.
function landscape(canvas, n = 0) {
  const g = canvas.getContext("2d"),
    W = 840,
    H = 220;
  canvas.width = W * 2;
  canvas.height = H * 2;
  g.scale(2, 2);
  let seed = 7383 + n * 171;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function poly(points, color) {
    g.fillStyle = color;
    g.beginPath();
    for (let [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "#f4eddb";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#ce4c32";
  g.beginPath();
  g.arc(595, 86, 47, 0, 7);
  g.fill();
  for (let j = 0; j < 40; j++) {
    let x = rand() * 830,
      y = 45 + rand() * 105;
    poly(
      [
        [x - 120 * rand(), y],
        [x, y - 1.7],
        [x + 160 * rand(), y],
      ],
      "#fff8e652",
    );
  }
  function pine(x, y, h, c) {
    poly(
      [
        [x - h * 0.03, y],
        [x, y - h],
        [x + h * 0.04, y],
      ],
      c,
    );
    for (let i = 0; i < 8; i++) {
      let a = i / 10,
        b = y - h * (1 - a),
        w = h * (a + 0.25) * 0.24;
      poly(
        [
          [x - w * rand(), b + h * 0.18],
          [x, b],
          [x + w * rand(), b + h * 0.16],
          [x, b + 0.13 * h],
        ],
        c,
      );
    }
  }
  function ridge(heights, c, trees) {
    let pts = [],
      noise = 0;
    for (let x = 0; x < W; x++) {
      let t = x / 70,
        j = Math.floor(t),
        r = t - j;
      noise = noise * 0.94 + rand() * 3 - 1.5;
      let y =
        heights[j] * (1 - r) +
        r * heights[j + 1] +
        noise +
        Math.sin(x * 0.09) * 2;
      pts.push([x, y]);
      if (trees && rand() < 0.65)
        pine(x, y + 3, (5 + rand() ** 4 * 20) * trees, c);
    }
    let grad = g.createLinearGradient(0, Math.min(...heights), 0, H);
    grad.addColorStop(0, c);
    grad.addColorStop(1, "#e7e2d2");
    poly([...pts, [840, H], [0, H]], grad);
    for (let j = 0; j < 2600; j++) {
      let [x, y] = pts[Math.floor(rand() * W)];
      y += rand() ** 2 * 65;
      poly(
        [
          [x, y],
          [x + rand() * 2, y + 3],
          [x - 10 * rand(), y + rand() * 15],
        ],
        rand() < 0.5 ? "#fff7da22" : "#3929150e",
      );
    }
  }
  ridge(
    [175, 154, 130, 120, 129, 105, 127, 86, 121, 102, 90, 120, 69],
    "#c9bfaa",
    0,
  );
  ridge(
    [175, 180, 159, 143, 142, 138, 114, 137, 147, 132, 122, 105, 88],
    "#9a9c8d",
    0.25,
  );
  ridge(
    [205, 203, 181, 151, 167, 145, 153, 173, 154, 172, 139, 153, 125],
    "#717e75",
    0.5,
  );
  let ink = "#414d46";
  function tower(x, y) {
    g.fillStyle = ink;
    g.fillRect(x - 1, y - 119, 2, 18);
    for (let i = 0; i < 9; i++) {
      let w = 16 - i * 0.96,
        b = y - 12 * i;
      poly(
        [
          [x - w, b],
          [x - w + 1, b - 11],
          [x + w - 1, b - 11],
          [x + w, b],
        ],
        ink,
      );
      poly(
        [
          [x - w, b],
          [x - w + 1, b - 10],
          [x - 2, b - 10],
          [x - 3, b],
        ],
        "#89745a",
      );
      poly(
        [
          [x - w - 5, b - 14],
          [x - w, b - 13],
          [x, b - (i == 8 ? 22 : 16)],
          [x + w, b - 13],
          [x + w + 5, b - 14],
          [x + w, b - 10],
          [x - w, b - 10],
        ],
        "#38423d",
      );
      g.fillStyle = "#202c29";
      g.fillRect(x - w * 0.55, b - 8, 2, 5);
    }
  }
  if (n === 0) tower(702, 144);
  if (n > 2) {
    for (let i = 0; i < 17; i++) {
      let x = 630 + i * 10,
        h = 15 + rand() * 35 + (n > 4 ? rand() * 22 : 0);
      g.fillStyle = "#676f62";
      g.fillRect(x, 158 - h, 9, h + 16);
      if (i % 4 === 1) g.fillRect(x, 88, 4, 65);
      for (let j = 0; j < h - 3; j += 5) {
        g.fillStyle = "#d5c8aa";
        g.fillRect(x + 2, 161 - h + j, 3, 1);
      }
    }
  }
  ridge(
    [220, 220, 215, 208, 201, 185, 200, 201, 180, 163, 140, 150, 125],
    ink,
    1,
  );
  ridge(
    [245, 240, 236, 222, 215, 230, 215, 222, 208, 208, 193, 177, 168],
    "#35413b",
    1.3,
  );
  for (let x = 775; x < 860; x += 3) pine(x, 230, rand() * 50 + 60, "#303d37");
  for (let i = 0; i < 8; i++) {
    let x = 460 + rand() * 85,
      y = 45 + rand() * 38,
      w = 3 + rand() * 5;
    poly(
      [
        [x - w, y - 3],
        [x - 1, y - 1],
        [x, y + 1],
        [x + 3, y - 2],
        [x + w, y - 2],
        [x, y + 3],
      ],
      ink,
    );
  }
  let fade = g.createLinearGradient(180, 0, 540, 0);
  fade.addColorStop(0, "#f4eddb");
  fade.addColorStop(0.5, "#f4eddbdc");
  fade.addColorStop(1, "#f4eddb00");
  g.fillStyle = fade;
  g.fillRect(0, 0, W, H);
  const pixels = g.getImageData(0, 0, W * 2, H * 2),
    d = pixels.data;
  for (let i = 0; i < d.length; i += 4) {
    let v = (rand() - 0.5) * 16;
    for (let j = 0; j < 3; j++) d[i + j] += v;
  }
  g.putImageData(pixels, 0, 0);
}
