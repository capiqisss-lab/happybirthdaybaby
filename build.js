// Local build. No network access or third-party packages needed.
const fs = require("node:fs");
const path = require("node:path");
process.chdir(__dirname);
const {
  captions = {},
  chapters = {},
  girlfriendPhotos = [],
  favouritePhoto,
  ...story
} = require("./content.js");
const read = (f) => fs.readFileSync(f, "utf8");
const base64 = (f) => fs.readFileSync(f).toString("base64");
const types = {
  ".jpg": "jpeg",
  ".jpeg": "jpeg",
  ".png": "png",
  ".webp": "webp",
};
const files = fs
  .readdirSync("photos", { withFileTypes: true })
  .filter((f) => f.isFile() && types[path.extname(f.name).toLowerCase()])
  .map((f) => f.name)
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
if (files.length > 120)
  throw Error("Use up to 120 photos. No files have been changed.");
const photos = files.map((file) => ({
  name: file,
  src:
    "data:image/" +
    types[path.extname(file).toLowerCase()] +
    ";base64," +
    base64(path.join("photos", file)),
  cap: String(captions[file] ?? ""),
  chapter: chapters[file] || "",
  favourite: file === favouritePhoto,
}));
const data = {
  ...story,
  // Keep the girlfriend set out of the shared album and contact sheet.
  photos: photos.filter((photo) => !girlfriendPhotos.includes(photo.name)),
  girlfriendPhotos: photos.filter((photo) => girlfriendPhotos.includes(photo.name)),
  voice: "",
  song: "",
  gift: false,
};
const tag = (code) => "<script>" + code + "</script>";
const scripts = [
  "src/studio.js",
  "vendor/three.min.js",
  "src/story.js",
  "src/scene.js",
].map((f) =>
  tag(
    read(f).replace(/@@(stitch|box|mail|party)@@/g, (_, k) =>
      base64("assets/" + k + ".png"),
    ),
  ),
);
const payload =
  '<script id="data" type="application/json">' +
  JSON.stringify(data).replaceAll("<", "\\u003c") +
  "</script>";
const html = read("src/template.html")
  .replace("/* THEME */", () => read("src/styles.css"))
  .replace("<!-- SCRIPTS -->", () => payload + scripts.join("\n"));
if (
  !html.includes('id="data"') ||
  (!html.includes("body{") && !html.includes("body {"))
)
  throw Error("Check template markers.");
fs.writeFileSync("index.html", html);
console.log(
  "Built index.html with " +
    photos.length +
    " photos. Open or refresh index.html in your browser.",
);
