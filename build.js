const fs = require("node:fs");
const esbuild = require("esbuild");
const packagejson = require("./package.json");
const { parseArgs } = require("node:util");
const { minifyTemplates, writeFiles } = require("esbuild-minify-templates");

const options = {
  entryFile: { type: "string", multiple: true },
  prod: { type: "boolean" },
};
const { values, tokens } = parseArgs({ options, tokens: true });
const isProdMode = values.prod;

// ***** COMPILATION ET BUNDLING *****
function buildFiles() {
  console.log(`=== Webcomposant \x1b[36m${packagejson.name}\x1b[0m ===`);
  console.log("Démarrage du build");

  // Vidage du dossier dist
  if (fs.existsSync("dist")) {
    try {
      fs.rmSync("dist", { recursive: true }, () => console.log("Suppression du répertoire dist."));
    } catch {
      console.warn("Répertoir dist occupé, suppression impossible");
    }
  }

  // Compilation + bundle avec esbuild en partant du point d'entrée du composant
  for (const file of values.entryFile) {
    try {
      esbuild
        .build({
          entryPoints: [`src/${file}`],
          bundle: true,
          format: "esm",
          plugins: [minifyTemplates(), writeFiles()],
          minify: isProdMode,
          outfile: `dist/${file.replace(".ts", ".js")}`,
          banner: {
            js: `// version v${packagejson.version}`,
          },
        })
        .then(() => {
          console.log("✔ Build terminé pour le fichier", file);
        });
    } catch (err) {
      console.error("\x1b[33m✘ [ERREUR]", err, "\x1b[0m");
    }
  }
}

// Lance le build initial
buildFiles();
