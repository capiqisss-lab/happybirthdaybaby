let render;
try {
  render = new T.WebGLRenderer({ canvas: art, antialias: true, alpha: true });
} catch {
  document.body.classList.add("fallback");
}
let scene = new T.Scene(),
  cam = new T.PerspectiveCamera(48, 1, 0.1, 80),
  dust = [],
  h = 0,
  progress = 0,
  finale = 0;
cam.position.z = 8;
for (let i = 0; i < 3; i++) {
  let p = [];
  for (let j = 0; j < 110; j++)
    p.push(
      Math.random() * 22 - 11,
      Math.random() * 13 - 6.5,
      Math.random() * 5 - 3,
    );
  let specks = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(p, 3),
    ),
    new T.PointsMaterial({
      size: 0.014 + i * 0.009,
      color: 0xffda9f,
      opacity: 0.36,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(specks);
  dust.push(specks);
}
function jump(dir) {
  let n = Math.max(0, Math.min(idx + dir, memories.length - 1));
  scrollTo({
    top:
      album.offsetTop +
      (n * (album.offsetHeight - h)) / Math.max(1, memories.length - 1),
    behavior: quiet ? "instant" : "smooth",
  });
}
function update() {
  h = intro.firstChild.offsetHeight;
  let top = scrollY,
    rect = album.getBoundingClientRect(),
    u = cl(-rect.top / (album.offsetHeight - h)) * (memories.length - 1),
    n = Math.round(u);
  track.style.width =
    (100 * top) /
      Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    "%";
  progress = ease(top / Math.max(1, intro.offsetHeight - h));
  hello.inert = progress < 0.72;
  hello.style.opacity = ease((progress - 0.58) / 0.42);
  intro.querySelector(".copy").style.opacity = 1 - ease(progress / 0.55);
  present.style.setProperty("--cut", progress * 100 + "%");
  let pos = timeline.parentElement.getBoundingClientRect();
  timeline.style.height = 100 * cl((h * 0.62 - pos.top) / pos.height) + "%";
  if (n !== idx) {
    idx = n;
    let stack = album.querySelector(".stack");
    for (let [i, f] of cards.entries())
      if (f && Math.abs(i - idx) > 3) {
        f.remove();
        cards[i] = null;
      }
    for (
      let i = Math.max(0, n - 3);
      i <= Math.min(n + 3, memories.length - 1);
      i++
    ) {
      if (cards[i]) continue;
      let f = document.createElement("figure");
      f.innerHTML =
        "<div class=peg></div>" +
        photo(i, false) +
        "<figcaption>" +
        esc(memories[i].cap || "Memory " + (i + 1)) +
        "</figcaption>";
      f.onclick = () => openPic(i);
      f.setAttribute("aria-label", "View photograph " + (i + 1));
      f.role = "button";
      f.tabIndex = 0;
      f.onkeydown = (e) => {
        if (e.key === "Enter") openPic(i);
      };
      stack.append(f);
      cards[i] = f;
    }
    count.textContent =
      "03　 /　 " +
      String(idx + 1).padStart(2, "0") +
      "　of　" +
      String(memories.length).padStart(2, "0");
    let b = album.querySelectorAll("button");
    b[1].disabled = !idx;
    b[2].disabled = idx === memories.length - 1;
  }
  let gap =
    Math.min(innerWidth * 0.73, h * 0.41, 400) +
    Math.min(innerWidth * 0.095, 110);
  cards.forEach((f, i) => {
    if (!f) return;
    let x = (i - u) * gap,
      k = cl(Math.abs(i - u));
    f.style.transform =
      "translate3d(calc(-50% + " +
      x +
      "px),0,0) rotate(" +
      (quiet ? 0 : 3.6 * S(i * 4.1 + 1) + 2.4 * S(3 * u + i)) +
      "deg) rotateY(" +
      (quiet ? 0 : 6 * S(i - u)) +
      "deg)";
    f.style.filter = "brightness(" + (1 - 0.25 * k) + ")";
    f.tabIndex = i === idx ? 0 : -1;
  });
  finale = cl((h - last.getBoundingClientRect().top) / h);
  if (finale < 0.1 && ac) {
    stopMic();
    if ($("mic")) mic.disabled = false;
  }
}
function size() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  if (render) {
    render.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    render.setSize(innerWidth, innerHeight, false);
  }
  update();
}
function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
const group = (p) => put(p, new T.Group()),
  model = (p, g, m, ...args) => put(p, new T.Mesh(g, m), ...args),
  cube = (p, w, h, l, m, ...args) =>
    model(p, new RoundedBoxGeometry(w, h, l, 3, 0.064), m, ...args),
  paint = (color, r = 0.32) =>
    new T.MeshPhysicalMaterial({
      color,
      roughness: r,
      metalness: 0.095,
      clearcoat: 0.38,
      side: T.DoubleSide,
    }),
  ivory = paint(0xf4faff, 0.52),
  ruby = paint(0x3973bf, 0.24),
  pink = paint(0x78bffd),
  golden = paint(0xffbb54);
scene.add(new T.HemisphereLight(0xfff8f4, 0xb7dcff, 1.24));
put(scene, new T.DirectionalLight(0xf3faff, 1.66), 5, 7, 5);
put(scene, new T.DirectionalLight(0xddecff, 2.8), -5, 4, -3);
put(scene, new T.PointLight(0xffffff, 25), -3, 4, 5);
const gift = group(scene),
  lid = group(gift),
  bottom = group(gift);
cube(bottom, 2.98, 0.14, 2.98, ivory, 0, -1.23, 0);
for (let s of [-1, 1]) {
  cube(bottom, 3, 2.18, 0.14, ivory, 0, -0.15, s * 1.43);
  cube(bottom, 0.14, 2.18, 2.76, ivory, s * 1.43, -0.15, 0);
  cube(bottom, 0.51, 2.2, 0.072, ruby, 0, -0.15, s * 1.512);
  cube(bottom, 0.072, 2.2, 0.51, ruby, s * 1.512, -0.15, 0);
}
cube(lid, 3.21, 0.57, 3.21, ivory);
cube(lid, 0.53, 0.61, 3.25, ruby);
cube(lid, 3.25, 0.62, 0.53, ruby);
let shape = new T.Shape();
shape.moveTo(0, -0.9);
shape.bezierCurveTo(-2, 0.4, -0.7, 1.55, 0, 0.66);
shape.bezierCurveTo(0.7, 1.55, 2, 0.4, 0, -0.9);
let heart = new T.ExtrudeGeometry(shape, {
  depth: 0.18,
  bevelSize: 0.16,
  bevelThickness: 0.22,
  bevelSegments: 6,
  curveSegments: 24,
});
heart.center();
const cake = group(scene),
  fire = [],
  cream = paint(0xfff3dd),
  berry = paint(0x4768aa),
  frost = paint(0x97caf4);
function cylinder(r, h, y, m, x = 0, z = 0) {
  return model(cake, new T.CylinderGeometry(r, r, h, 56), m, x, y, z);
}
cylinder(1.56, 0.1, -0.93, golden);
cylinder(1.47, 0.08, -0.85, cream);
for (let j = 0; j < 2; j++) {
  let r = 1.24 - j * 0.37,
    y = -0.53 + j * 0.64;
  cylinder(r, 0.59, y, frost);
  cylinder(r + 0.015, 0.115, y + 0.26, cream);
  cylinder(r + 0.003, 0.06, y - 0.07, cream);
  for (let i = 0; i < 24; i++) {
    let a = (i * Math.PI) / 12;
    let drop = model(
      cake,
      new T.SphereGeometry(0.11, 12, 10),
      cream,
      r * 0.94 * C(a),
      y + 0.215,
      r * 0.94 * S(a),
    );
    drop.scale.y = i % 3 ? 1 : 1.65;
    if (j && i % 3 === 0 && i !== 6) {
      let fruit = model(
        cake,
        new T.SphereGeometry(0.136, 14, 10),
        berry,
        0.69 * C(a),
        0.56,
        0.69 * S(a),
      );
      fruit.scale.y = 1.35;
      fruit.rotation.z = 0.35 * S(a);
    }
  }
}
for (let i = -1; i <= 1; i++) {
  let x = i * 0.31,
    z = i === 0 ? -0.19 : 0.1;
  cylinder(0.05, 0.64, 0.74, golden, x, z);
  let flame = model(
    cake,
    new T.SphereGeometry(0.079, 12, 10),
    new T.MeshBasicMaterial({ color: 0xff9628 }),
    x,
    1.21,
    z,
  );
  fire.push(flame);
  model(
    cake,
    new T.SphereGeometry(0.045, 10, 8),
    new T.MeshBasicMaterial({ color: 0xffec87 }),
    x,
    1.18,
    z + 0.063,
  );
}

let opened = 0;
function oval(parent, m, x, y, z, w, h, l) {
  let o = model(parent, new T.SphereGeometry(1, 24, 16), m, x, y, z);
  o.scale.set(w, h, l);
  return o;
}
function noise(mat, amount) {
  let a = new Uint8Array(256 * 256);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 255;
  let map = new T.DataTexture(a, 256, 256, T.RedFormat);
  map.needsUpdate = true;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4, 4);
  mat.bumpMap = map;
  mat.bumpScale = amount;
  mat.clearcoat = 0.04;
}
noise(ivory, 0.003);
noise(ruby, 0.001);
ruby.sheen = 1;
ruby.sheenColor.set(0xa9e4ff);
ruby.sheenRoughness = 0.45;
ruby.metalness = 0.36;
const loops = [],
  tails = [];
function silk(points, side, tail) {
  let curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x * side, y, z)),
    ),
    pos = [],
    uv = [],
    tri = [];
  for (let i = 0; i <= 64; i++) {
    let u = i / 64,
      p = curve.getPoint(u),
      t = curve.getTangent(u),
      across = tail
        ? new T.Vector3(1, 0.12 * S(u * 10), 0.09)
        : new T.Vector3(0.15 * side, -0.72 * C(u * 6.28) - 0.32, 1);
    across.addScaledVector(t, -across.dot(t)).normalize();
    let normal = t.clone().cross(across);
    for (let j = 0; j <= 12; j++) {
      let k = (j - 6) / 6,
        w = tail ? 0.255 : 0.16 + 0.39 * S(Math.PI * u) ** 0.6,
        v = p
          .clone()
          .addScaledVector(across, k * w)
          .addScaledVector(
            normal,
            0.055 * C(k * 3 + u * 7) + 0.022 * S(6 * k + u * 9),
          );
      pos.push(...v.toArray());
      uv.push(u, j / 12);
      let q = i * 13 + j;
      if (i * j) tri.push(q - 14, q - 1, q, q - 14, q, q - 13);
    }
  }
  let geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geom.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geom.setIndex(tri);
  geom.computeVertexNormals();
  let obj = model(lid, geom, ruby);
  (tail ? tails : loops).push(obj);
}
for (let j of [-1, 1]) {
  silk(
    [
      [0, 0.54, 0.04],
      [0.63, 1.13, -0.25],
      [1.28, 1.26, -0.22],
      [1.49, 0.86, 0.05],
      [1.29, 0.53, 0.26],
      [0.75, 0.51, 0.32],
      [0.07, 0.52, 0.11],
    ],
    j,
    false,
  );
  silk(
    [
      [0, 0.56, 0.18],
      [0.42, 0.43, 0.8],
      [0.66, 0.39, 1.5],
      [0.78, 0.22, 1.79],
      [0.88, -0.66, 1.89],
      [1.21, -1.59, 1.88],
      [1.44, -1.97, 1.96],
      [1.66, -1.94, 2.26],
    ],
    j,
    true,
  );
}
oval(lid, ruby, 0, 0.58, 0.16, 0.29, 0.25, 0.41);
const fur = paint(0xfff4e5, 0.96),
  blush = paint(0xffabb5, 0.81),
  ink = paint(0x38111a, 0.28);
noise(fur, 0.006);
fur.sheen = 0.8;
fur.sheenColor.set(0xffdecb);
const portrait = new T.TextureLoader().load("data:image/png;base64,@@stitch@@");
portrait.colorSpace = T.SRGBColorSpace;
portrait.anisotropy = 4;
function stitchDoll(parent) {
  const b = group(parent),
    cutout = model(
      b,
      new T.PlaneGeometry(1.86, (1.86 * 692) / 500),
      new T.MeshBasicMaterial({
        map: portrait,
        transparent: true,
        side: T.DoubleSide,
        alphaTest: 0.05,
      }),
    );
  b.tick = (t) => {
    b.rotation.z = 0.085 * S(2 * t);
    b.rotation.y = 0.09 * C(t * 1.7);
  };
  return b;
}
let bun = stitchDoll(gift),
  tiny = stitchDoll(cake);
tiny.scale.setScalar(0.42);
tiny.position.set(0, 0.995, 0.71);
const post = group(scene),
  flap = group(post),
  card = group(post),
  paper = paint(0xe9f7ff, 0.76),
  rose = paint(0x90bdef, 0.66);
cube(post, 4, 2.48, 0.12, paper);
cube(card, 3.65, 2.15, 0.05, cream);
card.position.z = 0.13;
let stamp = model(card, heart, ruby, 0, 0.44, 0.1);
stamp.scale.setScalar(0.245);
for (let i = 0; i < 3; i++)
  cube(card, 2.38 - i * 0.15, 0.022, 0.02, rose, 0, -0.09 - i * 0.19, 0.046);
function fold(p, v, m, z) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return model(p, g, m, 0, 0, z);
}
for (let j of [-1, 1])
  fold(post, [j * 2, 1.22, 0, j * 2, -1.23, 0, 0, -0.2, 0], rose, 0.21);
fold(post, [-2, -1.23, 0, 2, -1.23, 0, 0, 0.08, 0], paper, 0.23);
flap.position.set(0, 1.22, 0.25);
fold(flap, [-2, 0, 0, 2, 0, 0, 0, -1.67, 0], ivory, 0);
let wax = oval(flap, ruby, 0, -1.48, 0.04, 0.395, 0.39, 0.094);
let loveStamp = model(flap, heart, golden, 0, -1.48, 0.135);
loveStamp.scale.setScalar(0.17);
let floating = Array.from({ length: 17 }, (_, i) =>
  model(scene, heart, [pink, ruby, golden][i % 3]),
);
const pad = document.createElement("canvas");
pad.width = pad.height = 128;
let pen = pad.getContext("2d"),
  grad = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, "#5e192d65");
grad.addColorStop(1, "#5e192d00");
pen.fillStyle = grad;
pen.fillRect(0, 0, 128, 128);
let shadow = model(
  scene,
  new T.PlaneGeometry(5.6, 1.25),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(pad),
    transparent: true,
    depthWrite: false,
  }),
);
let pointer = 0,
  drift = 0;
addEventListener(
  "pointermove",
  (e) => (pointer = e.clientX / innerWidth - 0.5),
);
function frame(ms) {
  if (!render) return;
  requestAnimationFrame(frame);
  if (editor.open || document.hidden) return;
  let t = quiet ? 1 : ms * 0.001,
    small = innerWidth <= 740,
    W = cam.aspect * 7.12,
    X = small ? 0 : W * 0.205,
    Y = small ? -0.89 : 0,
    s = small ? Math.min(0.77, W * 0.169) : Math.min(1.02, W * 0.112),
    p = progress;
  drift += ((quiet ? 0 : pointer) - drift) * 0.06;
  let mailY = seal.getBoundingClientRect().top,
    endY = last.getBoundingClientRect().top;
  gift.visible = scrollY < intro.offsetHeight;
  post.visible = mailY < innerHeight && mailY > -innerHeight;
  cake.visible = endY < innerHeight && !celebrate;
  if (!gift.visible && !post.visible && !cake.visible && !celebrate) {
    art.style.visibility = "hidden";
    return;
  }
  art.style.visibility = "visible";
  let offset =
    (Math.max(0, scrollY - intro.offsetHeight + h) * 7.12) / innerHeight;
  gift.position.set(X, Y + offset + 0.065 * S(t * 1.8) - 0.38 * p, 0);
  gift.scale.setScalar(s);
  gift.rotation.set(
    0.425 - 0.32 * p + 0.03 * C(t),
    -0.51 + 0.44 * p + 0.09 * S(t * 0.9) + drift * 0.4,
    -0.045 + 0.03 * C(t),
  );
  let lift = ease((p - 0.12) / 0.73);
  lid.position.set(0.9 * lift, 1.08 + 3.45 * lift, -0.82 * lift);
  lid.rotation.z = -0.38 * lift;
  lid.scale.setScalar(1 - ease((p - 0.56) / 0.34) * 0.999);
  loops.forEach(
    (o, i) => (o.rotation.z = (i ? 1 : -1) * (0.025 * S(t * 2.7) + p * 0.15)),
  );
  tails.forEach((o, i) => {
    o.rotation.x = -0.018 + 0.032 * S(t * 2 + i) + lift * 0.24;
    o.rotation.z = (i ? 1 : -1) * (0.025 * C(t + i) + 0.25 * lift);
  });
  bun.position.set(0, -0.26 + 2.37 * lift + 0.055 * S(t * 3), 0.42);
  bun.scale.setScalar(0.23 + 0.78 * lift);
  bun.tick(t);
  tiny.tick(t);
  tiny.rotation.y = -0.34 * S(t * 0.67);
  let op = opened ? (quiet ? 1 : ease((ms - opened) / 1050)) : 0;
  post.position.set(
    X,
    (small ? -0.42 : 0) - (mailY * 7.12) / innerHeight - op * 0.57,
    0,
  );
  post.scale.setScalar(s * 1.15);
  post.rotation.set(0.04, 0.14 * S(t) + drift * 0.23, -0.12 + 0.02 * C(t));
  flap.rotation.x = -Math.PI * ease(op * 1.6);
  stamp.visible = op > 0.45;
  card.position.y = 1.33 * ease((op - 0.47) * 2);
  loveStamp.scale.setScalar(0.166 + 0.009 * S(4 * t));
  cake.position.set(X, (small ? -0.12 : 0) - (endY * 7.12) / innerHeight, 0);
  cake.scale.setScalar(s * 1.4);
  cake.rotation.set(0.25, 0.32 * S(t * 0.67) + drift * 0.5, 0);
  fire.forEach((o, i) => {
    o.scale.y = 1.67 + 0.28 * S(t * 11 + i);
    o.rotation.z = 0.12 * S(13 * t + i);
  });
  shadow.visible = gift.visible || post.visible || cake.visible;
  shadow.scale.setScalar(s);
  shadow.position.set(
    X,
    gift.visible
      ? gift.position.y - 2.1 * s
      : post.visible
        ? post.position.y - 1.86 * s
        : cake.position.y - 1.69 * s,
    -0.2,
  );
  floating.forEach((o, i) => {
    let v = (i * 0.618 + t * 0.12) % 1,
      burst = celebrate ? cl((ms - celebrate) / 2700) : 0;
    o.visible = gift.visible || post.visible || cake.visible || !!celebrate;
    let origin = gift.visible ? gift : post.visible ? post : cake;
    o.position.set(
      origin.position.x + (i % 2 ? -1 : 1) * s * (2.2 + 0.36 * S(t + i)),
      origin.position.y + (v - 0.45) * 5.4,
      0.3 * C(i),
    );
    let r = 0.12 * s * S(v * Math.PI);
    if (celebrate) {
      o.position.set(W * 0.43 * C(i * 2.4), 3.4 * S(i * 2.4 + t * 0.08), 0);
      r = 0.14 * burst;
    } else if (gift.visible && i > 6) {
      o.position.set(
        X + S(i * 13) * s * lift * 2.17,
        gift.position.y + s * (1 + v * 3),
        -0.4,
      );
      r *= lift;
    }
    o.rotation.set(0.4 * S(t + i), t + i, 0.36 * C(t + i));
    o.scale.setScalar(Math.max(0.001, r));
  });
  dust.forEach((o, i) => (o.rotation.z = t * 0.015 * (i + 1)));
  render.render(scene, cam);
}

edit.hidden = d.gift;
if (!d.gift) list();
show();
size();
onscroll = update;
onresize = size;
requestAnimationFrame(frame);
