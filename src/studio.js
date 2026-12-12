const $ = (id) => document.getElementById(id),
  d = JSON.parse($("data").textContent),
  esc = (s) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let page = 0,
  boom = 0,
  ctx,
  timer,
  busy = 0;
function music() {
  if (d.song) {
    if (trackAudio.paused) {
      trackAudio.play().catch(() => (sound.textContent = "Audio unavailable"));
      sound.textContent = "♫ Sound on";
    } else {
      trackAudio.pause();
      sound.textContent = "♫ Sound off";
    }
    return;
  }
  if (timer) {
    clearInterval(timer);
    timer = null;
    ctx.suspend();
    sound.textContent = "♫ Sound off";
    return;
  }
  ctx ??= new AudioContext();
  ctx.resume();
  let i = 0;
  function play() {
    let o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    o.frequency.value =
      220 *
      2 **
        ([0, 7, 12, 16, 14, 7, 4, 7, -5, 2, 7, 11, 9, 4, 2, 7][i++ % 16] / 12);
    o.connect(g).connect(ctx.destination);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.7);
    o.start();
    o.stop(t + 3);
  }
  play();
  timer = setInterval(play, 560);
  sound.textContent = "♫ Sound on";
}
for (let f of [
  "who",
  "by",
  "letter",
  "secret",
  "met",
  "age",
  "events",
  "reasons",
]) {
  $(f).value = d[f] || "";
  $(f).oninput = () => (d[f] = $(f).value);
}
function list() {
  rows.replaceChildren();
  d.photos.forEach((p, i) => {
    let r = document.createElement("div");
    r.innerHTML =
      "<b>" +
      (i + 1) +
      '</b> <img loading=lazy src="' +
      p.src +
      '"> <button>↑</button><button>Remove</button><input placeholder="What do you remember about this day?">';
    let [up, del, x] = r.querySelectorAll("button,input");
    up.onclick = () => {
      if (i) {
        d.photos.splice(i, 1);
        d.photos.splice(i - 1, 0, p);
        list();
      }
    };
    del.onclick = () => {
      d.photos.splice(i, 1);
      list();
    };
    x.value = p.cap;
    x.oninput = () => (p.cap = x.value);
    rows.append(r);
  });
  clearvoice.hidden = !d.voice;
  total.textContent = d.photos.length + " / 120 photographs";
  removeSong.hidden = !d.song;
}
pics.onchange = async () => {
  busy++;
  msg.textContent = "Preparing photos…";
  let errors = 0;
  let batch = [...pics.files];
  for (let f of batch) {
    total.textContent =
      "Adding photo " + (batch.indexOf(f) + 1) + " of " + batch.length;
    if (d.photos.length >= 120) {
      errors++;
      continue;
    }
    try {
      let b = await createImageBitmap(f),
        c = document.createElement("canvas"),
        s = Math.min(1, 1920 / Math.max(b.width, b.height));
      c.width = b.width * s;
      c.height = b.height * s;
      c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
      b.close();
      d.photos.push({ src: c.toDataURL("image/jpeg", 0.86), cap: "" });
    } catch {
      errors++;
    }
  }
  pics.value = "";
  busy--;
  list();
  msg.textContent = errors
    ? errors + " skipped. Check the limit or try JPEG."
    : "Photos ready.";
};
voice.onchange = () => {
  let f = voice.files[0];
  if (!f) return;
  if (f.size > 8000000 || !f.type.startsWith("audio/"))
    return (msg.textContent = "Choose audio under 8 MB.");
  let r = new FileReader();
  busy++;
  r.onload = () => {
    d.voice = r.result;
    list();
  };
  r.onloadend = () => {
    busy--;
    voice.value = "";
  };
  r.readAsDataURL(f);
};
clearvoice.onclick = () => {
  d.voice = "";
  list();
};
function save(gift) {
  if (busy) return (msg.textContent = "Please wait for your files.");
  if (gift && !d.letter.trim())
    return (msg.textContent = "Write your birthday paragraph first.");
  let root = document.createElement("html");
  root.lang = "en";
  for (let node of document.documentElement.children) {
    let copy = node.cloneNode(false);
    for (let child of node.children) {
      if (child.id === "stage" || child.id === "viewer")
        copy.append(child.cloneNode(false));
      else if (child.id === "editor") {
        let temp = document.createElement("div");
        temp.id = "rows";
        let orig = rows;
        orig.replaceWith(temp);
        copy.append(child.cloneNode(true));
        temp.replaceWith(orig);
      } else copy.append(child.cloneNode(true));
    }
    root.append(copy);
  }
  root.querySelector("#viewer").removeAttribute("open");
  root.querySelector("#sound").textContent = "♫ Sound off";
  root.querySelector("#editor").removeAttribute("open");
  for (let id of ["stage", "rows", "msg", "viewer"])
    root.querySelector("#" + id).replaceChildren();
  root.querySelector("#data").textContent = JSON.stringify({
    ...d,
    gift,
  }).replaceAll("<", "\\u003c");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["<!doctype html>", root.outerHTML], { type: "text/html" }),
  );
  a.download = gift ? "Happy-Birthday.html" : "Sky-Draft.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
