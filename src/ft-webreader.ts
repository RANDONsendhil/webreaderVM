import { speachModule } from "./modules/speach.module";
import { htmlTemplate } from "./templates/ft-webreader.html";
import { FTElement } from "@dsft/ft-element";

export class FTWebreader extends FTElement {
  // ***** VARIABLES *****
  // Constantes
  /** Nom du webcomposant affiché dans les logs */
  static readonly NAME = "FTWebreader";
  static readonly DEFAULT_MON_PARAM = 0;

  // Références HTML
  $playBtn!: HTMLButtonElement;
  $previousBtn!: HTMLButtonElement;
  $nextBtn!: HTMLButtonElement;
  $stopBtn!: HTMLButtonElement;
  $pauseBtn!: HTMLButtonElement;
  $rateBtns!: HTMLButtonElement[];

  // ***** INTERFACE HTMLElement *****
  constructor() {
    super(htmlTemplate);
    this._initHTMLRefs();
    this._initEvents();

    (globalThis as any).ftAutoloader?.registerDirective("ft-dropdown-directive.mjs").then((module: any) => {
      module.ftDropdownDirectiveManager.initAll(this.shadowRoot);
      module.ftDropdownDirectiveManager.observeNode(this.shadowRoot);
    });
    (globalThis as any).ftAutoloader?.registerDirective("ft-tooltip-directive.mjs").then((module: any) => {
      module.ftTooltipDirectiveManager.initAll(this.shadowRoot);
      module.ftTooltipDirectiveManager.observeNode(this.shadowRoot);
    });
  }

  protected override _initHTMLRefs(): void {
    this.$playBtn = this.shadowRoot!.querySelector("#btn-play")!;
    this.$previousBtn = this.shadowRoot!.querySelector("#btn-previous")!;
    this.$nextBtn = this.shadowRoot!.querySelector("#btn-next")!;
    this.$pauseBtn = this.shadowRoot!.querySelector("#btn-pause")!;
    this.$stopBtn = this.shadowRoot!.querySelector("#btn-stop")!;
    this.$rateBtns = [...this.shadowRoot!.querySelectorAll("button[data-rate]")] as HTMLButtonElement[];
  }
  protected override _initEvents(): void {
    this.$playBtn.addEventListener("click", this._handlePlayClick);
    this.$previousBtn.addEventListener("click", this._handlePreviousClick);
    this.$nextBtn.addEventListener("click", this._handleNextClick);
    this.$pauseBtn.addEventListener("click", this._handlePauseClick);
    this.$stopBtn.addEventListener("click", this._handleStopClick);

    for (let $btn of this.$rateBtns) {
      $btn.addEventListener("click", this._handleRateClick);
    }

    globalThis.addEventListener("beforeunload", this._handleBeforeUnload);
    globalThis.addEventListener("ft-webreader-speech-ended", this._handleSpeechEnded);
  }
  protected override _init() {
    // Aucune action qui dépend du DOM parent ou des slots
  }

  override disconnectedCallback(): void {
    this._handleStopClick();

    this.$playBtn.removeEventListener("click", this._handlePlayClick);
    this.$previousBtn.removeEventListener("click", this._handlePreviousClick);
    this.$nextBtn.removeEventListener("click", this._handleNextClick);
    this.$pauseBtn.removeEventListener("click", this._handlePauseClick);
    this.$stopBtn.removeEventListener("click", this._handleStopClick);

    for (let $btn of this.$rateBtns) {
      $btn.removeEventListener("click", this._handleRateClick);
    }

    globalThis.removeEventListener("beforeunload", this._handleBeforeUnload);
  }

  // ***** PARAMETRES *****
  static override get observedAttributes() {
    return [];
  }
  protected override _attributesActions(name: string, oldValue: string | null, newValue: string | null): void {
    // Aucun attribut en paramètre
  }

  // ***** FONCTIONS PRIVEES *****
  get _cssLoaded(): boolean {
    return globalThis.getComputedStyle(this.shadowRoot!.querySelector(".ds-webreader-content")!).getPropertyValue("display") === "flex";
  }

  /**
   * Si lecture en cours : affiche le bouton pause, active le bouton stop
   * Sinon la lecture est stoppée : affiche le bouton lire, désactive le bouton stop
   * Positionne le focus sur le bouton Lire ou Pause qui est nouvellement apparu
   *
   * **Attention** : à cause d'un bug de l'API, il n'est pas possible de mettre en pause PUIS d'arrêter la lecture.
   * Le bouton d'arrêt de la lecture ne doit donc pas être disponible quand la lecture est en pause.
   *
   * @param playing Vrai si la lecture est en cours, faux sinon
   */
  private _manageReadingButtons(playing: boolean) {
    this.$playBtn.hidden = playing;
    this.$pauseBtn.hidden = !playing;
    this.$stopBtn.disabled = !playing;
    this.$nextBtn.disabled = !playing;
    this.$previousBtn.disabled = !playing;

    if (playing) this.$pauseBtn.focus();
    else this.$playBtn.focus();
  }

  // ***** INTERACTIONS *****
  /** Au click sur le bouton de lecture, démarre la lecture du début ou redémarre la lecture si en pause */
  private readonly _handlePlayClick = () => {
    speachModule.startReading();
    this._manageReadingButtons(true);
  };

  /** Au click sur le bouton pause, met en pause la lecture */
  private readonly _handlePauseClick = () => {
    speachModule.pauseReading();
    this._manageReadingButtons(false);
  };

  /** Au click sur le bouton stop, arrête la lecture */
  private readonly _handleStopClick = () => {
    speachModule.stopReading();
    this._manageReadingButtons(false);
  };

  /** Au click sur un bouton pour changer le débit, pause puis change le début de lecture, gère l'apparence des boutons */
  private readonly _handleRateClick = (e: Event) => {
    const $oldRateBtn = this.shadowRoot!.querySelector('[aria-pressed="true"]')!;

    const $newRateBtn = e.currentTarget as HTMLElement;
    speachModule.changeRate(Number.parseFloat($newRateBtn.dataset["rate"]!));

    $newRateBtn.ariaPressed = "true";
    $newRateBtn.classList.add("text-primary");
    $newRateBtn.insertAdjacentHTML("afterbegin", '<span aria-hidden="true" class="icon icon-check"></span>');

    $oldRateBtn.ariaPressed = "false";
    $oldRateBtn.classList.remove("text-primary");
    $oldRateBtn.querySelector(".icon")?.remove();
  };

  private readonly _handleSpeechEnded = () => {
    speachModule.stopReading();
    this._manageReadingButtons(false);
  };

  /** Avant le déchargement de la page, arrête la synthèse vocale */
  private readonly _handleBeforeUnload = () => {
    speachModule.stopReading();
  };

  private readonly _handlePreviousClick = () => {
    speachModule.changeSentence("previous");
    this._manageReadingButtons(true);
  };

  private readonly _handleNextClick = () => {
    speachModule.changeSentence("next");
    this._manageReadingButtons(true);
  };
}

if (!globalThis.customElements.get("ft-webreader")) globalThis.customElements.define("ft-webreader", FTWebreader);
