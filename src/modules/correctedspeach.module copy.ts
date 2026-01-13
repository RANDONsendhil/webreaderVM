const SYNTH: SpeechSynthesis = globalThis.speechSynthesis;

let speechRate = 1;
let fullTextToRead = "";
let sentences: string[] = [];
let currentSentence = 0;
let sentenceStart = 0;
let nodeOffsets: { node: Text; start: number; end: number }[] = [];
let shouldStop = false;
let speechSessionId = 0;
let isReadingSelection = false;

/** Cancel speech reliably (Firefox-safe) */
function cancelSpeech() {
  shouldStop = true;
  speechSessionId++;
  SYNTH.cancel();
  globalThis.getSelection()?.removeAllRanges();
}

/** Stop reading */
function stopReading() {
  cancelSpeech();
}

/** Start reading (resume if paused) */
function startReading() {
  shouldStop = false;

  if (SYNTH.paused) return SYNTH.resume();
  if (SYNTH.speaking) return;

  const selection = getSelection();
  selection ? readSelectedText(selection) : readAllPage();
}

/** Pause reading */
function pauseReading() {
  if (SYNTH.speaking) SYNTH.pause();
}

/** Change reading rate */
function changeRate(rate: number) {
  speechRate = rate;
  if (SYNTH.speaking) {
    cancelSpeech();
    shouldStop = false;
    readSentence();
    if (SYNTH.paused) SYNTH.pause();
  }
}

/** Change current sentence */
function changeSentence(order: "previous" | "next") {
  if (SYNTH.speaking) {
    cancelSpeech();
    shouldStop = false;
    order === "next" ? updateToNextParagraph() : updateToPreviousParagraph();
    readSentence();
  }
}

/** Read entire page */
function readAllPage() {
  const element = document.querySelector("main");
  if (!element) return;

  const textNodes = getAllTextNodes(element);
  if (!textNodes.length) return;

  fullTextToRead = "";
  nodeOffsets = [];

  for (const node of textNodes) {
    if (node.textContent) {
      const start = fullTextToRead.length;
      fullTextToRead += " " + node.textContent;
      nodeOffsets.push({ node, start, end: fullTextToRead.length });
    }
  }

  sentences = fullTextToRead.match(/[^.!?]+[.!?]+[\])'"`’”]*|.+/g) || [];
  currentSentence = 0;
  isReadingSelection = false;
  readSentence();
}

/** Read one sentence (manual progression) */
function readSentence() {
  if (shouldStop) return;
  if (currentSentence >= sentences.length) {
    globalThis.dispatchEvent(new CustomEvent("ft-webreader-speech-ended"));
    return;
  }

  const sentence = sentences[currentSentence].trim().replace(/[.!?]+[\])'"`'"]*$/, "");
  sentenceStart = fullTextToRead.indexOf(sentence);

  const utter = new SpeechSynthesisUtterance(sentence);
  const mySession = speechSessionId; // capture session

  utter.lang = "fr-FR";
  utter.pitch = 1;
  utter.rate = speechRate;

  // Highlight words as reading
  utter.onboundary = (e) => {
    if (mySession === speechSessionId) handleSpeechBoundary(e);
  };

  utter.onend = () => {
    if (mySession !== speechSessionId) return; // Firefox fix
    // Auto-progress for selected text, manual for page reading
    if (isReadingSelection && !shouldStop) {
      currentSentence++;
      readSentence();
    }
  };

  SYNTH.speak(utter);
}

/** Read selected text with inline word highlighting */
function readSelectedText(selection: string) {
  if (SYNTH.speaking && !SYNTH.paused) {
    cancelSpeech();
  }
  shouldStop = false;

  // Wrap selection in a span for inline highlighting
  const sel = globalThis.getSelection();
  if (!sel || sel.rangeCount === 0) return;

  const range = sel.getRangeAt(0);
  if (range.collapsed) return;

  const span = document.createElement("span");
  span.style.cssText = "background: transparent;";

  try {
    range.surroundContents(span);
  } catch (e) {
    // If surroundContents fails (complex selection), just read normally
    fullTextToRead = selection;
    sentences = selection.match(/[^.!?]+[.!?]+[\])'"`'"]*|.+/g) || [selection];
    currentSentence = 0;
    nodeOffsets = [];
    readSentence();
    return;
  }

  // Set up text nodes from the wrapped span
  const textNodes = getAllTextNodes(span);
  fullTextToRead = "";
  nodeOffsets = [];

  for (const node of textNodes) {
    if (node.textContent) {
      const start = fullTextToRead.length;
      fullTextToRead += node.textContent;
      nodeOffsets.push({ node, start, end: fullTextToRead.length });
    }
  }

  sentences = fullTextToRead.match(/[^.!?]+[.!?]+[\])'"`'"]*|.+/g) || [fullTextToRead];
  currentSentence = 0;
  isReadingSelection = true;
  readSentence();
}

/** Move to next paragraph */
function updateToNextParagraph() {
  const current = currentSentence;
  const max = sentences.length - 1;
  if (current >= max) return;

  const currentText = sentences[current].trim();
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

/** Move to previous paragraph */
function updateToPreviousParagraph() {
  const current = currentSentence;
  if (current <= 0) return;

  const currentText = sentences[current].trim();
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

/** Read next paragraph manually */
function readNextParagraph() {
  cancelSpeech();
  shouldStop = false;
  updateToNextParagraph();
  readSentence();
}

/** Read previous paragraph manually */
function readPreviousParagraph() {
  cancelSpeech();
  shouldStop = false;
  updateToPreviousParagraph();
  readSentence();
}

/** Highlight word while speaking */
function handleSpeechBoundary(event: SpeechSynthesisEvent) {
  if (event.name !== "word" || event.charIndex == null) return;

  const absIndex = sentenceStart + event.charIndex;
  const offsetData = nodeOffsets.find(({ start, end }) => absIndex >= start && absIndex < end);
  if (!offsetData) return;

  const { node, start } = offsetData;
  const localIndex = absIndex - start;
  const nodeText = node.textContent ?? "";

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

/** Get all text nodes under a node */
function getAllTextNodes(node: Node): Text[] {
  if (node.nodeType === Node.TEXT_NODE) return [node as Text];
  return [...node.childNodes].flatMap(getAllTextNodes);
}

/** Get user selection */
function getSelection(): string | null {
  const s = globalThis.getSelection();
  return (s && s.toString().trim()) || null;
}

/** Export module */
export const speachModule = {
  startReading,
  stopReading,
  pauseReading,
  changeSentence,
  changeRate,
  readSelectedText,
  readNextParagraph,
  readPreviousParagraph,
};
