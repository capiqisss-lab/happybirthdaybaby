const { BoxGeometry, Vector3 } = THREE;

const _tempNormal = new Vector3();

function getUv(
  faceDirVector,
  normal,
  uvAxis,
  projectionAxis,
  radius,
  sideLength,
) {
  const totArcLength = (2 * Math.PI * radius) / 4;

  // length of the planes between the arcs on each axis
  const centerLength = Math.max(sideLength - 2 * radius, 0);
  const halfArc = Math.PI / 4;

  // Get the vector projected onto the Y plane
  _tempNormal.copy(normal);
  _tempNormal[projectionAxis] = 0;
  _tempNormal.normalize();

  // total amount of UV space alloted to a single arc
  const arcUvRatio = (0.5 * totArcLength) / (totArcLength + centerLength);

  // the distance along one arc the point is at
  const arcAngleRatio = 1.0 - _tempNormal.angleTo(faceDirVector) / halfArc;

  if (Math.sign(_tempNormal[uvAxis]) === 1) {
    return arcAngleRatio * arcUvRatio;
  } else {
    // total amount of UV space alloted to the plane between the arcs
    const lenUv = centerLength / (totArcLength + centerLength);
    return lenUv + arcUvRatio + arcUvRatio * (1.0 - arcAngleRatio);
  }
}

class RoundedBoxGeometry extends BoxGeometry {
  constructor(width = 1, height = 1, depth = 1, segments = 2, radius = 0.1) {
    // ensure segments is odd so we have a plane connecting the rounded corners
    segments = segments * 2 + 1;

    // ensure radius isn't bigger than shortest side
    radius = Math.min(width / 2, height / 2, depth / 2, radius);

    super(1, 1, 1, segments, segments, segments);

    // if we just have one segment we're the same as a regular box
    if (segments === 1) return;

    const geometry2 = this.toNonIndexed();

    this.index = null;
    this.attributes.position = geometry2.attributes.position;
    this.attributes.normal = geometry2.attributes.normal;
    this.attributes.uv = geometry2.attributes.uv;

    //

    const position = new Vector3();
    const normal = new Vector3();

    const box = new Vector3(width, height, depth)
      .divideScalar(2)
      .subScalar(radius);

    const positions = this.attributes.position.array;
    const normals = this.attributes.normal.array;
    const uvs = this.attributes.uv.array;

    const faceTris = positions.length / 6;
    const faceDirVector = new Vector3();
    const halfSegmentSize = 0.5 / segments;

    for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
      position.fromArray(positions, i);
      normal.copy(position);
      normal.x -= Math.sign(normal.x) * halfSegmentSize;
      normal.y -= Math.sign(normal.y) * halfSegmentSize;
      normal.z -= Math.sign(normal.z) * halfSegmentSize;
      normal.normalize();

      positions[i + 0] = box.x * Math.sign(position.x) + normal.x * radius;
      positions[i + 1] = box.y * Math.sign(position.y) + normal.y * radius;
      positions[i + 2] = box.z * Math.sign(position.z) + normal.z * radius;

      normals[i + 0] = normal.x;
      normals[i + 1] = normal.y;
      normals[i + 2] = normal.z;

      const side = Math.floor(i / faceTris);

      switch (side) {
        case 0: // right
          // generate UVs along Z then Y
          faceDirVector.set(1, 0, 0);
          uvs[j + 0] = getUv(faceDirVector, normal, "z", "y", radius, depth);
          uvs[j + 1] =
            1.0 - getUv(faceDirVector, normal, "y", "z", radius, height);
          break;

        case 1: // left
          // generate UVs along Z then Y
          faceDirVector.set(-1, 0, 0);
          uvs[j + 0] =
            1.0 - getUv(faceDirVector, normal, "z", "y", radius, depth);
          uvs[j + 1] =
            1.0 - getUv(faceDirVector, normal, "y", "z", radius, height);
          break;

        case 2: // top
          // generate UVs along X then Z
          faceDirVector.set(0, 1, 0);
          uvs[j + 0] =
            1.0 - getUv(faceDirVector, normal, "x", "z", radius, width);
          uvs[j + 1] = getUv(faceDirVector, normal, "z", "x", radius, depth);
          break;

        case 3: // bottom
          // generate UVs along X then Z
          faceDirVector.set(0, -1, 0);
          uvs[j + 0] =
            1.0 - getUv(faceDirVector, normal, "x", "z", radius, width);
          uvs[j + 1] =
            1.0 - getUv(faceDirVector, normal, "z", "x", radius, depth);
          break;

        case 4: // front
          // generate UVs along X then Y
          faceDirVector.set(0, 0, 1);
          uvs[j + 0] =
            1.0 - getUv(faceDirVector, normal, "x", "y", radius, width);
          uvs[j + 1] =
            1.0 - getUv(faceDirVector, normal, "y", "x", radius, height);
          break;

        case 5: // back
          // generate UVs along X then Y
          faceDirVector.set(0, 0, -1);
          uvs[j + 0] = getUv(faceDirVector, normal, "x", "y", radius, width);
          uvs[j + 1] =
            1.0 - getUv(faceDirVector, normal, "y", "x", radius, height);
          break;
      }
    }
  }
}

function asset(k, v) {
  let b = Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
  document.documentElement.style.setProperty(
    "--" + k,
    "url(" + URL.createObjectURL(new Blob([b], { type: "image/png" })) + ")",
  );
}
asset("box", "@@box@@");
asset("mail", "@@mail@@");
asset("party", "@@party@@");
const T = THREE,
  quiet = matchMedia("(prefers-reduced-motion:reduce)").matches,
  cl = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
  C = Math.cos,
  S = Math.sin;
let cards,
  celebrate = 0,
  mouse = 0,
  tilt = 0;
let trackAudio = new Audio(),
  memories = [],
  idx = 0,
  stream,
  ac,
  stopTimer,
  seen,
  observer,
  clock;
song.onchange = () => {
  let f = song.files[0];
  if (!f) return;
  if (f.size > 1e7 || !f.type.startsWith("audio/"))
    return (msg.textContent = "Choose audio under 10 MB.");
  let reader = new FileReader();
  busy++;
  reader.onload = () => {
    d.song = reader.result;
    removeSong.hidden = false;
  };
  reader.onloadend = () => {
    busy--;
    song.value = "";
  };
  reader.readAsDataURL(f);
};
removeSong.onclick = () => {
  d.song = "";
  removeSong.hidden = true;
  trackAudio.pause();
};
function stats() {
  words.textContent =
    (letter.value.trim().match(/\S+/g) || []).length +
    " words · " +
    letter.value.length +
    " characters";
}
letter.addEventListener("input", stats);
stats();
const lines = (x, def) =>
  (x?.trim() || def)
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
const photo = (i, lazy = true) =>
  memories[i].src
    ? "<img " +
      (lazy ? "loading=lazy " : "") +
      'decoding=async alt="Our memory ' +
      (i + 1) +
      '" src="' +
      memories[i].src +
      '">'
    : '<span class="sample sample' + (i % 3) + '"></span>';
function show() {
  opened = 0;
  clearInterval(clock);
  stopMic();
  celebrate = 0;
  seen = new Set();
  trackAudio.pause();
  if (timer) {
    clearInterval(timer);
    timer = null;
    ctx.suspend();
  }
  sound.textContent = "♫ Sound off";
  trackAudio = new Audio(d.song || undefined);
  trackAudio.loop = true;
  const name = esc(d.who || "Sayang"),
    eventsList = lines(
      d.events,
      "One little hello on a dating app.\nThe first time I stayed up much too late talking to you.\nSomewhere along the way, you became the first person I wanted to tell everything.",
    ),
    things = lines(
      d.reasons,
      "The way you make me laugh when I’m trying to stay serious.\nHow easy it is to be quiet with you.\nYour little updates about your day.\nHow even a quick meal turns into a memory.\nThe way you tell a story with your whole face.\nHow excited I get when I see your name.",
    ),
    body = d.letter.trim()
      ? d.letter
      : "I wanted to give you a little collection of the moments I wish I could keep forever. Some of them are here in pictures. The rest are the ordinary ones when neither of us thought to take out a phone.\n\nLike the few seconds before we hang up when we’ve both already said goodbye and somehow we’re still talking.\n\nHappy birthday, sayang. I hope this year gives you a thousand little reasons to smile.";
  memories = d.photos.length
    ? d.photos
    : [
        "Something I wrapped for you.",
        "All the words I saved.",
        "Your wish, my love.",
      ].map((cap) => ({ cap }));
  stage.innerHTML = `<section id=intro><div class=pin><div id=present></div><button id=unwrap aria-label="Open the present" onclick="hint.click()"></button><div id=hello>SURPRISE BABY,<p class=gift-tag>UNTUK BABY KESAYANGAN I ♡</p><button onclick="document.getElementById('giftSecret').toggleAttribute('hidden')">P.S.</button><p id=giftSecret hidden>${esc(d.secret || "Your real surprise is still waiting for you. ♡")}</p></div><div class=copy><small>01　 /　 A little birthday surprise</small><h1>FOR YOU BABY.</h1><p>NAH HADIAH UNTUK BABY<br>SINCE I TAHU BABY SUKA STITCH</p><button id=hint onclick="scrollTo({top:intro.offsetHeight-innerHeight,behavior:quiet?'instant':'smooth'})"><b>↓</b>Drag the ribbon or tap to unwrap</button></div></div></section>
<section id=story><small>02　 /　 Our story</small><h2 class=reveal>It started with<br><i>a hello.</i></h2><div class=thread><div id=timeline></div>${eventsList.map((s, i) => "<p class=reveal><small>✦　" + String(i + 1).padStart(2, "0") + "</small><br>" + esc(s) + "</p>").join("")}</div><p id=elapsed></p></section>
<section id=album style="height:${Math.max(180, 100 + (memories.length - 1) * 77)}svh"><div class=pin><div><small id=count></small><div id=photoChapters></div><h2>Little pieces <i>of us.</i></h2></div><div class=stack></div><div class=railnav><button onclick="openPic(idx)">Enlarge ↗</button><button aria-label="Previous photograph" onclick="jump(-1)">←</button><span>Scroll to travel</span><button aria-label="Next photograph" onclick="jump(1)">→</button><button onclick="wall.scrollIntoView()">See all ↓</button></div></div></section>
<section id=girlfriend><small>A closer look</small><h2 class=reveal>Her, <i>as I see her.</i></h2><p class=featured-intro>Three pictures I wanted to keep in their own little place.</p><div class=featured-grid>${(d.girlfriendPhotos || []).map((p, i) => '<figure class=featured-photo><img loading=lazy decoding=async alt="Her photo ' + (i + 1) + '" src="' + p.src + '"><figcaption>' + esc(p.cap || 'LOOK BABY SO CANTIK KAN PADAHAL BIRTHDAY I DASAR OVERSHADOW I.') + '</figcaption></figure>').join("")}</div></section>
<section id=wall><small>The contact sheet　 /　 ${memories.length} frames</small><h2 class=reveal>Every <i>frame.</i></h2><div class=grid>${memories.map((p, i) => '<button aria-label="Open photo ' + (i + 1) + '" onclick="openPic(' + i + ')">' + photo(i) + "</button>").join("")}</div></section>
<section id=love><small>04　 /　 Choose a star</small><h2>The little things<br><i>I love about you.</i></h2><div id=buttons>${things.map((v, i) => '<button aria-label="Reason ' + (i + 1) + '" style="--n:' + i + '"><span>✧</span></button>').join("")}</div><p aria-live=polite id=reason>A reason in every star.</p><small id=found></small></section>
<section id=seal><small>05　 /　 Written just for you</small><h2>DETIK PALING <i>DITUNGGU TUNGGU.</i></h2><button id=envelope aria-label="Break wax seal" onclick="unseal()"><span>♥</span></button><p onclick="unseal()">Tap the wax seal to open your letter.</p></section>
<section id=note hidden><article class=paper><i>Dear ${name},</i>${d.voice ? '<p><button onclick="this.nextElementSibling.play()">Hear me read it</button><audio controls onplay="if(timer||!trackAudio.paused)music()" src="' + d.voice + '"></audio></p>' : ""}<div id=writing></div><i class=sign>With love, ${esc(d.by)}</i><br><button onclick="keepLetter()">Keep this letter ↓</button></article></section>
<section id=last><div><small>06　 /　 ${d.age ? "Turning " + esc(d.age) : "Your birthday"}</small><h2>Make a <i>wish.</i></h2></div><div><button class=go onclick="wish()">Blow out the candles</button> <button id=mic onclick="listenBlow()">Use microphone</button><p id=micInfo>Or tap to celebrate without a microphone.</p></div></section>`;
  const photoChapterButtons = document.getElementById("photoChapters");
  const chapterStarts = new Map();
  memories.forEach((photo, index) => {
    if (photo.chapter && !chapterStarts.has(photo.chapter))
      chapterStarts.set(photo.chapter, index);
  });
  for (const [label, index] of chapterStarts) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => jump(index - idx);
    photoChapterButtons.append(button);
  }
  let ribbonStart = null;
  unwrap.onpointerdown = (event) => {
    ribbonStart = event.clientX;
    unwrap.setPointerCapture(event.pointerId);
  };
  unwrap.onpointerup = (event) => {
    if (ribbonStart !== null && Math.abs(event.clientX - ribbonStart) > 24)
      hint.click();
    ribbonStart = null;
  };
  writing.textContent = body;
  buttons.querySelectorAll("button").forEach(
    (b, i) =>
      (b.onclick = () => {
        seen.add(i);
        b.classList.add("picked");
        reason.textContent = things[i];
        found.textContent = seen.size + " / " + things.length + " discovered";
        if (!quiet)
          reason.animate(
            [{ transform: "translateY(14px)", opacity: 0 }, { opacity: 1 }],
            { duration: 500 },
          );
      }),
  );
  if (d.met) {
    function tick() {
      let secs = Math.floor(
        (Date.now() - new Date(d.met + "T00:00:00")) / 1000,
      );
      elapsed.textContent =
        secs >= 0
          ? Math.floor(secs / 86400) +
            " days, " +
            (Math.floor(secs / 3600) % 24) +
            " hours, " +
            (Math.floor(secs / 60) % 60) +
            " minutes and " +
            (secs % 60) +
            " seconds since we met."
          : "";
    }
    tick();
    clock = setInterval(tick, 1000);
  }
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
    { threshold: 0.04 },
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  document.querySelectorAll(".grid button").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
  cards = [];
  idx = -1;
  scrollTo(0, 0);
  update();
}
function unseal() {
  opened = performance.now();
  envelope.classList.add("open");
  note.hidden = false;
  seal.lastElementChild.textContent = "IKHLAS DARI HATI I";
  setTimeout(
    () => note.scrollIntoView({ behavior: quiet ? "instant" : "smooth" }),
    quiet ? 0 : 1550,
  );
}
function keepLetter() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "Dear " +
          d.who +
          ",\n\n" +
          writing.textContent +
          "\n\nWith love, " +
          d.by,
      ],
      { type: "text/plain;charset=utf-8" },
    ),
  );
  a.download = "My-letter.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
let current = 0;
function openPic(i) {
  current = (i + memories.length) % memories.length;
  viewer.innerHTML =
    '<button onclick="viewer.close()">Close ×</button><div id=printCard><div>' +
    photo(current, false) +
    "</div><p>" +
    esc(memories[current].cap || "Memory " + (current + 1)) +
    '</p></div><button onclick="openPic(current-1)">←</button> <button onclick="printCard.classList.toggle(\'turned\')">Flip photo</button> <button onclick="openPic(current+1)">→</button>';
  if (!viewer.open) viewer.showModal();
}
viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft") openPic(current - 1);
  if (e.key === "ArrowRight") openPic(current + 1);
};
function stopMic() {
  clearTimeout(stopTimer);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  if (ac) ac.close().catch(() => {});
  ac = null;
}
async function listenBlow() {
  let button = mic;
  button.disabled = true;
  try {
    let audio = new AudioContext();
    ac = audio;
    await audio.resume();
    let input = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!button.isConnected || audio !== ac) {
      input.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = input;
    let analyser = ac.createAnalyser();
    ac.createMediaStreamSource(stream).connect(analyser);
    let wave = new Uint8Array(512),
      frames = 0;
    micInfo.textContent = "Blow gently towards your microphone.";
    let start = performance.now();
    function check() {
      if (!stream || ac !== audio) return;
      analyser.getByteTimeDomainData(wave);
      let volume = Math.sqrt(
        wave.reduce((v, x) => v + (x - 128) ** 2, 0) / 512,
      );
      frames = volume > 13 ? frames + 1 : 0;
      if (frames > 5) return wish();
      requestAnimationFrame(check);
    }
    stopTimer = setTimeout(() => {
      stopMic();
      button.disabled = false;
      if (button.isConnected)
        micInfo.textContent = "Tap the candle button or try again.";
    }, 12000);
    check();
  } catch {
    stopMic();
    button.disabled = false;
    if (button.isConnected)
      micInfo.textContent =
        "Microphone unavailable. Tap to blow out the candles.";
  }
}
addEventListener("pagehide", stopMic);
function wish() {
  stopMic();
  celebrate = performance.now();
  if (last.classList.contains("dimming") || last.classList.contains("wished"))
    return;
  const cakeChapter = last;
  cakeChapter.classList.add("dimming");
  const smoke = document.createElement("span");
  smoke.className = "candle-smoke";
  smoke.setAttribute("aria-hidden", "true");
  cakeChapter.append(smoke);
  setTimeout(
    () => {
      if (cakeChapter.isConnected) revealBirthday();
    },
    quiet ? 0 : 1150,
  );
}
function revealBirthday() {
  last.classList.remove("dimming");
  last.classList.add("wished");
  const favourite = memories.findIndex((photo) => photo.favourite);
  const chosen =
    favourite >= 0 ? favourite : memories.findIndex((photo) => photo.src);
  const b2 = (d.girlfriendPhotos || []).find((photo) => photo.name === "b2.jpeg");
  const birthdayPhoto = b2
    ? '<div class=birthday-photo><img decoding=async alt="Birthday girl" src="' + b2.src + '"></div>'
    : chosen < 0
      ? ""
      : "<div class=birthday-photo>" + photo(chosen, false) + "</div>";

  last.innerHTML =
    "<small>With all my love</small><h2>HAPPY BIRTHDAY BABY</h2>" +
    birthdayPhoto +
    '<button id=future onclick="promiseShow()">P.S. One more thing　♡</button>';
  if (!quiet)
    for (let i = 0; i < 85; i++) {
      let el = document.createElement("b");
      el.className = "petal";
      el.style.background = ["#ac8045", "#f5cd87", "#fff3d4"][i % 3];
      last.append(el);
      el.animate(
        [
          { transform: "translate(0,0)" },
          {
            transform:
              "translate(" +
              (Math.random() - 0.5) * 105 +
              "vw,-" +
              (20 + Math.random() * 55) +
              "vh) rotate(380deg)",
            offset: 0.43,
          },
          {
            transform:
              "translate(" +
              (Math.random() - 0.5) * 122 +
              "vw,65vh) rotate(790deg)",
          },
        ],
        { duration: 2300 + Math.random() * 1600 },
      ).onfinish = () => el.remove();
    }
}
function promiseShow() {
  future.outerHTML =
    "<div class=promise><small>For all our tomorrows</small><p>" +
    esc(
      d.secret ||
        "One day I want to come home to you, put the groceries down and hear every little thing about your day.",
    ) +
    '</p><button onclick="show()">Start again ↑</button></div>';
  last.scrollIntoView({ behavior: quiet ? "instant" : "smooth" });
}
