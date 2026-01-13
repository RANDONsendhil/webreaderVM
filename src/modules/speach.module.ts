const SYNTH: SpeechSynthesis = globalThis.speechSynthesis;

const SELECTION_HIGHLIGHT_STYLES = {
  background: "rgba(215, 215, 189, 0.3)",
  border: "2px solid rgba(73, 71, 65, 0.6)",
  borderRadius: "4px",
  padding: "2px 4px",
  margin: "0",
} as const;

let speechRate = 1;

let fullTextToRead = "";
let sentences: string[] = [];
let currentSentence = 0;
let sentenceStart = 0;
let nodeOffsets: { node: Text; start: number; end: number }[] = [];
let isCancelled = false;
let shouldStop = false;
let selectionSpan: HTMLSpanElement | null = null;
let isReadingSelection = false;

/** Annule la lecture en cours */
function cancelSpeech() {
  isCancelled = true;
  shouldStop = true;
  SYNTH.cancel();
}

/** Nettoie le span de sélection */
function cleanupSelectionSpan() {
  if (selectionSpan && selectionSpan.parentNode) {
    const parent = selectionSpan.parentNode;
    while (selectionSpan.firstChild) {
      parent.insertBefore(selectionSpan.firstChild, selectionSpan);
    }
    parent.removeChild(selectionSpan);
    selectionSpan = null;
  }
}

/** Vide la queue de lecture et vide la sélection */
function stopReading() {
  cancelSpeech();
  cleanupSelectionSpan();
  isReadingSelection = false;
  globalThis.getSelection()?.removeAllRanges();
  setTimeout(() => globalThis.getSelection()?.removeAllRanges(), 10);
}

/** Si la lecture était en pause, relance la lecture, sinon récupère la lecture à partir de la sélection ou de la page */
function startReading() {
  // Si la phrase a été coupée en plein milieu, ou qu'il reste des phrases à dire
  if (SYNTH.paused || SYNTH.speaking) {
    shouldStop = false;
    SYNTH.resume();
  } else {
    const selection = getSelection();
    if (selection) readSelectedText(selection);
    else readAllPage();
  }
}

/** Met la lecture en pause */
function pauseReading() {
  if (!SYNTH.paused) SYNTH.pause();
}

/**
 * Vide la lecture, si le changement a été fait en cours de lecture on reprend la phrase du début avec le nouveau débit.
 * Si le débit est changé pendant une pause, on remet en pause afin de pouvoir relancer via le bouton.
 */
function changeRate(rate: number) {
  speechRate = rate;

  if (SYNTH.speaking) {
    cancelSpeech();
    readSentence();
    if (SYNTH.paused) SYNTH.pause();
  }
}

/**
 * Permet de changer la phrase lue.
 * @param next Vrai pour passer à la phrase suivante, faux pour la phrase précédente
 */
function changeSentence(order: "previous" | "next") {
  if (SYNTH.speaking) {
    cancelSpeech();
    console.log("------------>speech cancelled-");

    if (order === "next") readNextParagraph();
    else readPreviousParagraph();
    console.log("------------>block else  cancelled-");
    readSentence();
  }
}

// *** READINGS ***
/** Démarre la lecture de la page */
function readAllPage() {
  const element = document.querySelector("main");
  if (!element) return;

  const textNodes = getAllTextNodes(element);
  if (textNodes.length === 0) return;

  fullTextToRead = "";
  nodeOffsets = [];

  for (const node of textNodes) {
    if (node.textContent) {
      const start = fullTextToRead.length;
      fullTextToRead += " " + node.textContent; // Ajout d'un espace systématique pour éviter de coller les textes sans espaces
      const end = fullTextToRead.length;
      nodeOffsets.push({ node, start, end });
    }
  }

  sentences = fullTextToRead.match(/[^.!?]+[.!?]+[\])'"`’”]*|.+/g) || [];
  currentSentence = 0;
  readSentence();
}

/** Ajoute une phrase à la synthèse vocale et met en surlignance les mot */
function readSentence() {
  if (currentSentence >= sentences.length) {
    cleanupSelectionSpan();
    isReadingSelection = false;
    globalThis.dispatchEvent(new CustomEvent("ft-webreader-speech-ended"));
  } else {
    isCancelled = false;
    shouldStop = false;
    const sentence = sentences[currentSentence].trim().replace(/[.!?]+[\])'"`’”]*$/, "");
    sentenceStart = fullTextToRead.indexOf(sentence);

    const utter = new SpeechSynthesisUtterance(sentence);
    utter.lang = "fr-FR";
    utter.pitch = 1;
    utter.onboundary = handleSpeechBoundary;
    utter.onend = handleSpeechEnd;
    utter.rate = speechRate;
    SYNTH.speak(utter);
  }
}

/** Lit uniquement le texte sélectionné par l'utilisateur */
function readSelectedText(selection: string) {
  if (SYNTH.speaking && !SYNTH.paused) cancelSpeech();
  shouldStop = false;

  const sel = globalThis.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if (range.collapsed) return;

  cleanupSelectionSpan();
  // Entoure la sélection d'un wrapper visuel
  wrapSelectionWithHighlight(range);
  prepareTextForReading(selectionSpan!);

  isReadingSelection = true;
  readSentence();
}

/** Entoure la sélection d'un wrapper visuel */
function wrapSelectionWithHighlight(range: Range): void {
  const wrapper = document.createElement("div");
  wrapper.dataset.ftReader = "selection";

  Object.entries(SELECTION_HIGHLIGHT_STYLES).forEach(([property, value]) => {
    const cssProperty = property.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
    wrapper.style.setProperty(cssProperty, value, "important");
  });

  const fragment = range.extractContents();
  wrapper.appendChild(fragment);
  range.insertNode(wrapper);
  selectionSpan = wrapper;
}

/** Prépare le texte pour la lecture en extrayant les nœuds texte */
function prepareTextForReading(container: HTMLElement): void {
  const textNodes = getAllTextNodes(container);
  fullTextToRead = "";
  nodeOffsets = [];

  for (const node of textNodes) {
    if (node.textContent) {
      const start = fullTextToRead.length;
      fullTextToRead += node.textContent;
      nodeOffsets.push({ node, start, end: fullTextToRead.length });
    }
  }

  sentences = fullTextToRead.match(/[^.!?]+[.!?]+[\])'"\`'"]*|.+/g) || [fullTextToRead];
  currentSentence = 0;
}

/** Passe au paragraphe suivant dans le texte */
function readNextParagraph() {
  const current = currentSentence;
  const max = sentences.length - 1;

  if (current >= max) return;

  const currentText = sentences[current]?.trim();
  if (!currentText) {
    currentSentence = Math.min(current + 3, max);
    return;
  }

  const getNode = (text: string, start = 0) =>
    nodeOffsets.find(({ start: s, end }) => {
      const pos = fullTextToRead.indexOf(text, start);
      return pos >= s && pos < end;
    })?.node?.parentElement;

  const currentStart = fullTextToRead.indexOf(currentText);
  const currentNode = getNode(currentText);

  const nextIndex = sentences.slice(current + 1).findIndex((sentence) => {
    const nextText = sentence.trim();
    const nextStart = fullTextToRead.indexOf(nextText, currentStart + currentText.length);

    return (
      getNode(nextText, currentStart + currentText.length) !== currentNode ||
      /\n\s*\n|\n\s+[A-ZÀ-Ÿ]|\.(\s{2,}|\s*\n)[A-ZÀ-Ÿ]/.test(fullTextToRead.substring(currentStart + currentText.length, nextStart))
    );
  });

  currentSentence = nextIndex === -1 ? Math.min(current + 3, max) : current + 1 + nextIndex;
}

/** Passe au paragraphe précédent dans le texte */
function readPreviousParagraph() {
  const current = currentSentence;
  if (current <= 0) return;
  const currentText = sentences[current]?.trim();
  if (!currentText) {
    currentSentence = Math.max(current - 3, 0);
    return;
  }
  const currentStart = fullTextToRead.indexOf(currentText);
  const currentNode = nodeOffsets.find(({ start, end }) => currentStart >= start && currentStart < end)?.node?.parentElement;
  for (let i = current - 1; i >= 0; i--) {
    const prevText = sentences[i].trim();
    const prevStart = fullTextToRead.indexOf(prevText);
    const prevNode = nodeOffsets.find(({ start, end }) => prevStart >= start && prevStart < end)?.node?.parentElement;

    if (
      (prevNode && currentNode && prevNode !== currentNode) ||
      /\n\s*\n|\n\s+[A-ZÀ-Ÿ]|\.(\s{2,}|\s*\n)[A-ZÀ-Ÿ]/.test(fullTextToRead.substring(prevStart + prevText.length, currentStart))
    ) {
      currentSentence = i;
      return;
    }
  }
  currentSentence = Math.max(current - 3, 0);
}

// *** SPEACH EVENTS ***
/** Met en surbrillance les mots au fur et à mesure que la synthèse vocale lit le texte */
function handleSpeechBoundary(event: SpeechSynthesisEvent) {
  if (isCancelled) return; // Don't highlight if speech was cancelled

  if (event.name === "word" && typeof event.charIndex === "number") {
    const absIndex = sentenceStart + event.charIndex;
    const offsetData = nodeOffsets.find(({ start, end }) => absIndex >= start && absIndex < end);

    if (!offsetData) return;
    const { node, start } = offsetData;
    const localIndex = absIndex - start;
    const nodeText = node.textContent || "";

    let wordStart = localIndex;
    while (wordStart > 0 && !/\s/.test(nodeText[wordStart - 1])) wordStart--;
    let wordEnd = localIndex;
    while (wordEnd < nodeText.length && !/\s/.test(nodeText[wordEnd])) wordEnd++;

    const range = document.createRange();
    range.setStart(node, wordStart);
    range.setEnd(node, wordEnd);
    const sel = globalThis.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }
}

/** A la fin d'une phrase lue, lit la phrase suivante */
function handleSpeechEnd() {
  if (isCancelled || shouldStop) {
    cleanupSelectionSpan();
    isReadingSelection = false;
    return;
  }
  currentSentence++;
  readSentence();
}

// *** UTILS ***
/**
 * Récupère tous les noeuds textuels à partir d'un noeud
 * @param node Noeud de départ
 * @returns Tous les noeuds textuels
 */
function getAllTextNodes(node: Node): Text[] {
  let nodes: Text[] = [];
  if (node.nodeType === Node.TEXT_NODE) {
    nodes.push(node as Text);
  } else {
    for (const child of node.childNodes) {
      nodes = nodes.concat(getAllTextNodes(child));
    }
  }
  return nodes;
}

/**
 * Récupère la sélection de texte de l'utilisateur
 * @returns Le texte sélectionné si présent, null sinon
 */
function getSelection(): string | null {
  const selection = globalThis.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  const selectedText = selection.toString().trim();
  return selectedText || null;
}

export const speachModule = {
  startReading: startReading,
  stopReading: stopReading,
  pauseReading: pauseReading,
  changeSentence: changeSentence,
  changeRate: changeRate,
};
