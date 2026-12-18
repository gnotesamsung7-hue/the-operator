// Original pixel art for The Operator. One character per pixel; '.' is see-through.
// Colours: k outline, a accent, A dark accent, c screen glow, s skin, S skin shade, h hair,
// w white, g grey, G dark grey, r red, y yellow, b blue, p purple, o orange, n brown, N dark brown
var OP_COLORS = {k:'#0b130d',a:'#00c853',A:'#00782f',c:'#9dffbf',s:'#e8b48a',S:'#c48a5e',h:'#2d1f16',w:'#f4fff7',g:'#8a9c90',G:'#3c4a41',r:'#ff4d5e',y:'#ffd23f',b:'#45a8ff',p:'#a97bff',o:'#ff9a3c',n:'#9a6a43',N:'#5b3b22'};

// Patch, the guide: a calm, dry-witted switchboard operator who always gets the line through.
// Drawn in code on a 32x32 grid, with a 1-px dark outline so it reads on light and dark.
// States: idle, think, happy, oops, talk, sleep, look (magnifier), update (gear), download (arrow). Each returns an array of frames (rows of text).
function patchFrame(state, f) {
  var W = 32, g = [], x, y;
  for (y = 0; y < W; y++) { g.push([]); for (x = 0; x < W; x++) g[y].push('.'); }
  function set(x, y, c) { if (x >= 0 && y >= 0 && x < W && y < W) g[y][x] = c; }
  function rect(x0, y0, w, h, c) { for (var yy = y0; yy < y0 + h; yy++) for (var xx = x0; xx < x0 + w; xx++) set(xx, yy, c); }
  function ell(cx, cy, rx, ry, c, ymax) {
    for (var yy = 0; yy < W; yy++) for (var xx = 0; xx < W; xx++) {
      var dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && (ymax == null || yy <= ymax)) set(xx, yy, c);
    }
  }
  var bob = (state === 'idle' && f === 1) || (state === 'happy' && f === 1) ? 1 : 0;
  var sx = state === 'oops' ? (f === 0 ? -1 : 1) : 0;
  var b = bob;
  // body + head
  ell(16 + sx, 29 + b, 11, 7, 'G');
  rect(13 + sx, 22 + b, 6, 1, 'a'); set(14 + sx, 23 + b, 'a'); set(17 + sx, 23 + b, 'a'); set(15 + sx, 24 + b, 'a'); set(16 + sx, 24 + b, 'a');
  rect(14 + sx, 19 + b, 4, 3, 'S');
  ell(16 + sx, 13 + b, 7, 7.6, 's');
  for (y = 6; y < 22; y++) for (x = 20; x < 24; x++) if (g[y][x + sx] === 's' && x >= 21) set(x + sx, y, 'S');
  ell(16 + sx, 8.6 + b, 7.6, 4.8, 'h', 9 + b);
  set(11 + sx, 10 + b, 'h'); set(12 + sx, 10 + b, 'h'); set(19 + sx, 10 + b, 'h');
  // headset: band over the hair, ear cups, mic
  for (x = 9; x <= 23; x++) { var t = (x + 0.5 - 16) / 7.6; var yy = Math.round(8.6 + b - 5.4 * Math.sqrt(Math.max(0, 1 - t * t))); set(x + sx, yy, 'A'); }
  rect(7 + sx, 11 + b, 3, 6, 'a'); rect(8 + sx, 12 + b, 1, 4, 'A');
  rect(22 + sx, 11 + b, 3, 6, 'a'); rect(23 + sx, 12 + b, 1, 4, 'A');
  set(22 + sx, 17 + b, 'G'); set(21 + sx, 18 + b, 'G'); set(20 + sx, 19 + b, 'G'); set(19 + sx, 19 + b, 'a');
  // arms and hands
  var typing = state === 'think' || state === 'update' || state === 'download';
  if (typing) {
    var up = f === 0 ? 0 : 1;
    rect(8 + sx, 25 + up, 4, 2, 's'); rect(20 + sx, 26 - up, 4, 2, 's');
  } else if (state === 'happy') {
    rect(25 + sx, 14 + b, 2, 8, 'G'); rect(24 + sx, 11 + b, 4, 3, 's');
  } else if (state === 'look') {
    var ly = f === 1 ? 1 : 0;
    rect(24, 19 + ly, 3, 6, 'G'); rect(24, 18 + ly, 3, 2, 's');
    set(27, 17 + ly, 'n'); set(28, 16 + ly, 'n');
    for (var a2 = 0; a2 < 16; a2++) { var an = a2 / 16 * Math.PI * 2; set(Math.round(28.5 + 3.2 * Math.cos(an)), Math.round(12.5 + ly + 3.2 * Math.sin(an)), 'g'); }
    rect(27, 11 + ly, 3, 3, 'c'); set(28, 11 + ly, 'w');
  }
  // outline pass: every empty pixel next to the character turns dark
  var o = [];
  for (y = 0; y < W; y++) for (x = 0; x < W; x++) if (g[y][x] === '.') {
    var n = (y > 0 && g[y - 1][x] !== '.') || (y < W - 1 && g[y + 1][x] !== '.') || (x > 0 && g[y][x - 1] !== '.') || (x < W - 1 && g[y][x + 1] !== '.');
    if (n) o.push([x, y]);
  }
  o.forEach(function (p) { g[p[1]][p[0]] = 'k'; });
  // face
  var ex = 12 + sx + (state === 'look' ? 1 : 0), ey = 13 + b;
  if (state === 'sleep' || (state === 'idle' && f === 2)) { rect(ex, ey + 1, 2, 1, 'k'); rect(ex + 6, ey + 1, 2, 1, 'k'); }
  else if (state === 'happy') { set(ex, ey + 1, 'k'); set(ex + 1, ey, 'k'); set(ex + 2, ey + 1, 'k'); set(ex + 6, ey + 1, 'k'); set(ex + 7, ey, 'k'); set(ex + 8, ey + 1, 'k'); }
  else { rect(ex, ey, 2, 2, 'k'); rect(ex + 6, ey, 2, 2, 'k'); set(ex, ey, 'w'); set(ex + 6, ey, 'w'); }
  if (state === 'oops') { set(ex - 1, ey - 2, 'k'); set(ex, ey - 2, 'k'); set(ex + 7, ey - 2, 'k'); set(ex + 8, ey - 2, 'k'); }
  var mx = 14 + sx, my = 17 + b;
  if (state === 'happy') { set(mx, my, 'k'); rect(mx + 1, my + 1, 3, 1, 'k'); set(mx + 4, my, 'k'); }
  else if (state === 'oops') { rect(mx + 1, my, 3, 1, 'k'); set(mx, my + 1, 'k'); set(mx + 4, my + 1, 'k'); }
  else if (state === 'talk' && f === 1) { rect(mx + 1, my, 3, 2, 'k'); set(mx + 2, my + 1, 'r'); }
  else if (state === 'sleep') { rect(mx + 2, my, 1, 1, 'k'); }
  else { rect(mx + 1, my, 3, 1, 'k'); }
  set(ex - 1, ey + 3, 'r'); set(ex + 8, ey + 3, 'r');
  // desk and glowing keyboard
  rect(0, 28, W, 1, 'k'); rect(0, 29, W, 3, 'g'); rect(5, 29, 22, 2, 'G');
  for (x = 6; x < 26; x += 2) set(x, 29, typing ? ((x / 2 + f) % 2 ? 'c' : 'a') : 'c');
  for (x = 7; x < 26; x += 2) set(x, 30, 'A');
  // extras drawn on top
  if (state === 'happy') { var sp = f === 2 ? [[4, 4], [27, 6]] : f === 1 ? [[5, 7], [28, 3]] : [[3, 6], [26, 4]]; sp.forEach(function (p) { set(p[0], p[1], 'y'); set(p[0] - 1, p[1], 'y'); set(p[0] + 1, p[1], 'y'); set(p[0], p[1] - 1, 'y'); set(p[0], p[1] + 1, 'y'); }); }
  if (state === 'oops') { set(25 + sx, 8 + f, 'b'); set(25 + sx, 9 + f, 'b'); set(26 + sx, 9 + f, 'b'); }
  if (state === 'think') { for (var d = 0; d < 3; d++) set(25 + d * 2, 4, d <= f + 1 ? 'a' : 'G'); }
  if (state === 'update') {
    var gx = 27, gy = 5;
    rect(gx - 1, gy - 1, 3, 3, 'g'); set(gx, gy, 'k');
    var teeth = f === 0 ? [[0, -2], [0, 2], [-2, 0], [2, 0]] : [[-2, -2], [2, -2], [-2, 2], [2, 2]];
    teeth.forEach(function (t) { set(gx + t[0], gy + t[1], 'g'); });
    set(gx - 4, gy + 2, 'y'); set(gx - 5, gy + 3, 'y');
  }
  if (state === 'download') {
    var dy = f === 0 ? 2 : 4;
    rect(26, dy, 2, 3, 'a'); rect(24, dy + 3, 6, 1, 'a'); rect(25, dy + 4, 4, 1, 'a'); rect(26, dy + 5, 2, 1, 'a');
    rect(23, 10, 8, 1, 'A');
  }
  if (state === 'sleep') { var zx = f ? 25 : 24, zy = f ? 2 : 4; rect(zx, zy, 5, 1, 'w'); set(zx + 3, zy + 1, 'w'); set(zx + 2, zy + 2, 'w'); set(zx + 1, zy + 3, 'w'); rect(zx, zy + 4, 5, 1, 'w'); }
  return g.map(function (r) { return r.join(''); });
}
var OP_GUIDE = {
  idle:  [patchFrame('idle', 0), patchFrame('idle', 1), patchFrame('idle', 2)],
  think: [patchFrame('think', 0), patchFrame('think', 1)],
  happy: [patchFrame('happy', 0), patchFrame('happy', 1), patchFrame('happy', 2)],
  oops:  [patchFrame('oops', 0), patchFrame('oops', 1)],
  talk:  [patchFrame('talk', 0), patchFrame('talk', 1)],
  sleep: [patchFrame('sleep', 0), patchFrame('sleep', 1)],
  look:  [patchFrame('look', 0), patchFrame('look', 1)],
  update: [patchFrame('update', 0), patchFrame('update', 1)],
  download: [patchFrame('download', 0), patchFrame('download', 1)]
};

// Profile avatars the user can pick, 12x12.
var OP_AVATARS = [
  {name:'Hood', px:[
    "....AAAA....",
    "...AAAAAA...",
    "..AAAAAAAA..",
    "..AAkkkkAA..",
    ".AAkcckcckA.",
    ".AAkkkkkkkA.",
    ".AAAkkkkAAA.",
    "..AAAAAAAA..",
    ".AAAAaaAAAA.",
    "AAAAAaaAAAAA",
    "AAAAAaaAAAAA",
    "AAAAAAAAAAAA"]},
  {name:'Bot', px:[
    ".....a......",
    ".....a......",
    "..gggggggg..",
    ".gGGGGGGGGg.",
    ".gGccGGccGg.",
    ".gGccGGccGg.",
    ".gGGGGGGGGg.",
    ".gGGaaaaGGg.",
    "..gggggggg..",
    "....gggg....",
    "..gggggggg..",
    ".gggggggggg."]},
  {name:'Cat', px:[
    ".o........o.",
    ".oo......oo.",
    ".oooooooooo.",
    "oooooooooooo",
    "ooakoooakooo",
    "ooakoooakooo",
    "oooooyyooooo",
    "ooowookoowoo",
    ".ooooooooo..",
    "..oooooooo..",
    ".oowwwwwwoo.",
    "oooowwwwoooo"]},
  {name:'Astro', px:[
    "...wwwwww...",
    "..wwwwwwww..",
    ".wwbbbbbbww.",
    ".wbbcbbbbbw.",
    ".wbcbbbbbbw.",
    ".wbbbbbbbbw.",
    ".wwbbbbbbww.",
    "..wwwwwwww..",
    ".gwwwwwwwwg.",
    "gwwwrwwawwwg",
    "gwwwwwwwwwwg",
    "gwwwwwwwwwwg"]},
  {name:'Ninja', px:[
    "...kkkkkk...",
    "..kkkkkkkk..",
    ".kkkkkkkkkk.",
    ".kkkkkkkkkkr",
    ".rrrrrrrrrrr",
    ".kswksswkkr.",
    ".kkkkkkkkkk.",
    ".kkkkkkkkkk.",
    "..kkkkkkkk..",
    ".GkkkkkkkkG.",
    "GGGkkkkkkGGG",
    "GGGGkkkkGGGG"]},
  {name:'Tarsier', px:[
    "nn........nn",
    "nNn......nNn",
    ".nnnnnnnnnn.",
    "nnnnnnnnnnnn",
    "nwwwnnnnwwwn",
    "wwkkwnnwkkww",
    "wwkkwnnwkkww",
    "nwwwnnnnwwwn",
    ".nnnnNNnnnn.",
    "..nnnnnnnn..",
    "..nnnnnnnn..",
    ".nnn....nnn."]},
  {name:'Alien', px:[
    "..p......p..",
    "...p....p...",
    "..pppppppp..",
    ".pppppppppp.",
    "pppppppppppp",
    "ppkkkppkkkpp",
    "ppkwkppkwkpp",
    "pppppppppppp",
    ".pppkkkkppp.",
    "..pppppppp..",
    "...pppppp...",
    "..pp....pp.."]},
  {name:'Pilot', px:[
    "...hhhhhh...",
    "..hhhhhhhh..",
    ".hhhhhhhhhh.",
    ".kkkkkkkkkk.",
    "kkccckkccckk",
    "kkccckkccckk",
    ".kkkkkkkkkk.",
    ".ssssssssss.",
    "..sssskssss.",
    "...ssssss...",
    ".aaassssaaa.",
    "aaaaaaaaaaaa"]}
];

// Queue icons, 10x10, one per download type.
var OP_ICONS = {
  video: [
    "kkkkkkkkkk",
    "kwkwkwkwkk",
    "kkkkkkkkkk",
    "kaaaaaaaak",
    "kaaawaaaak",
    "kaaawwaaak",
    "kaaawaaaak",
    "kkkkkkkkkk",
    "kwkwkwkwkk",
    "kkkkkkkkkk"],
  audio: [
    "......kkkk",
    "....kkaaak",
    "..kkaaaaak",
    "..kaaakkkk",
    "..kak....k",
    "..kak..kkk",
    "kkkak.kaak",
    "kaaak.kaak",
    "kaaak..kk.",
    ".kkk......"],
  playlist: [
    "..kkkkkkkk",
    "..kaaaaaak",
    "kkkkkkkkak",
    "kAAAAAAkak",
    "kAAwAAAkak",
    "kAAwwAAkkk",
    "kAAwAAAk..",
    "kAAAAAAk..",
    "kkkkkkkk..",
    ".........."]
};

// Draws a sprite onto a canvas at a whole-number scale, crisp edges.
function opDrawSprite(cv, rows, scale) {
  var h = rows.length, w = rows[0].length;
  cv.width = w * scale; cv.height = h * scale;
  var ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
    var c = OP_COLORS[rows[y].charAt(x)];
    if (c) { ctx.fillStyle = c; ctx.fillRect(x * scale, y * scale, scale, scale); }
  }
}
