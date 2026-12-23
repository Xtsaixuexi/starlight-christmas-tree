// Assemble one offline HTML file from the readable sources.
const fs = require("node:fs");
const path = require("node:path");
const { gzipSync } = require("node:zlib");
const file = (name) => fs.readFileSync(path.join(__dirname, name));
const read = (name) => file(name).toString("utf8").replace(/\r\n/g, "\n");

const modules = [
  "core", "colors", "lights", "music", "geometry", "renderer",
  "app", "gifts", "styles", "greeting", "storage", "camera"
];
const vision = "node_modules/@mediapipe/tasks-vision/";
const bundle = [
  "assets/hand_landmarker.task",
  vision + "vision_bundle.mjs",
  vision + "wasm/vision_wasm_internal.js",
  vision + "wasm/vision_wasm_internal.wasm"
].map((name) => gzipSync(file(name)).toString("base64"));
const font = file("assets/great-vibes.woff2").toString("base64");
const css = read("src/style.css").replace("/* FONT_FACE */",
  "@font-face{font-family:Vibes;src:url(data:font/woff2;base64," + font + ")}");
const js = modules.map((name) => "// src/" + name + ".js\n" + read("src/" + name + ".js")).join("\n")
  .replace("BUNDLED_CAMERA", () => JSON.stringify(bundle));
const license = "<!-- Great Vibes\n" + read("assets/OFL.txt") + "\n-->\n" +
  '<script type="text/plain" id="license">MediaPipe Tasks Vision and Hand Landmarker · Google LLC\n' +
  read("assets/Apache-2.0.txt") + "</script>";
const html = read("src/template.html")
  .replace("<!-- FONT_LICENSE -->", () => license)
  .replace("/* CSS */", () => css)
  .replace("/* JS */", () => js);
if (!html.includes(bundle[0]) || !html.includes('id="packed">EMPTY</script>')) {
  throw Error("The offline bundle is incomplete or contains personalized content.");
}
fs.writeFileSync(path.join(__dirname, "index.html"), html);
console.log("Built index.html · " + (Buffer.byteLength(html) / 1048576).toFixed(2) + " MiB");

