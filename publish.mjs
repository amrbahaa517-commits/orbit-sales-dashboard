import { copyFileSync, rmSync } from "node:fs";
copyFileSync("_out/dev.html", "index.html");
copyFileSync("_out/app.js", "app.js");
copyFileSync("_out/style.css", "style.css");
rmSync("_out", { recursive: true, force: true });
console.log("published index.html, app.js, style.css");
