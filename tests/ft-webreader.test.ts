import { test, expect, vi } from "vitest";
import { FTElement } from "@dsft/ft-element";
import { FTWebreader } from "../src/ft-webreader";
import { speachModule } from "../src/modules/speach.module";

// Mock pour éviter une erreur à la déconnexion du webcomposant
speachModule.stopReading = vi.fn();

let mockImport = new FTWebreader(); // Importe le fichier du webcomposant dans l'environnement de test
FTElement.STYLE_URL = ""; // Empêche d'essayer de charger le CSS

const normalUsecase = `<ft-webreader></ft-webreader>`;
let component: FTWebreader;

// ***** Vérification du rendu HTML *****
test("Le HTML généré à l'initialisation est conforme", async () => {
  await init(normalUsecase);
  await expect(component.shadowRoot!.innerHTML).toMatchFileSnapshot("./snapshots/init.html");
});

/** Initialisation des conditions pour les tests */
async function init(html: string) {
  document.body.innerHTML = html;
  component = document.querySelector("ft-webreader")! as FTWebreader;

  await new Promise((r) => setTimeout(r));
}
