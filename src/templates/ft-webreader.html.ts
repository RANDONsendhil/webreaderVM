import css from "./ft-webreader.css";

export const htmlTemplate = document.createElement("template");
htmlTemplate.innerHTML = /*html*/ `<style>${css}</style>
<div class="ds-webreader"> 
  <div class="ds-webreader-content">
    <button
      class="btn btn-tertiary light btn-ratio-square"
      id="btn-previous"
      type="button"
      data-ft-tooltip="Paragraphe précédent"
      data-ft-vocalize="false"
      disabled>
      <span aria-hidden="true" class="icon icon-double-chevron-l"></span>
      <span class="btn-content sr-only">Lire le paragraphe précédent</span>
    </button>

    <button
      class="btn btn-tertiary light btn-ratio-square"
      id="btn-play"
      type="button"
      data-ft-tooltip="Lire"
      data-ft-vocalize="false">
      <span aria-hidden="true" class="icon icon-play"></span>
      <span class="btn-content sr-only">Lire le contenu de la page</span>
    </button>

    <button
      class="btn btn-tertiary light btn-ratio-square"
      id="btn-pause"
      type="button"
      data-ft-tooltip="Mettre en pause"
      data-ft-vocalize="false"
      hidden>
      <span aria-hidden="true" class="icon icon-pause"></span>
      <span class="btn-content sr-only">Mettre en pause la lecture</span>
    </button>

    <button
      class="btn btn-tertiary light btn-ratio-square"
      id="btn-next"
      type="button"
      data-ft-tooltip="Paragraphe suivant"
      data-ft-vocalize="false"
      disabled>
      <span aria-hidden="true" class="icon icon-double-chevron-r"></span>
      <span class="btn-content sr-only">Lire le paragraphe suivant</span>
    </button>

    <button
      class="btn btn-tertiary light btn-ratio-square"
      id="btn-stop"
      type="button"
      data-ft-tooltip="Arrêter"
      data-ft-vocalize="false"
      disabled>
      <span aria-hidden="true" class="icon icon-stop"></span>
      <span class="btn-content sr-only">Arrêter la lecture</span>
    </button>

    <div class="dropup">
      <button
        class="btn btn-tertiary light btn-ratio-square"
        data-ft-dropdown="dropdown-speed"
        type="button"
        data-ft-tooltip="Vitesse de lecture"
        data-ft-placement="right"
        data-ft-vocalize="false">
        <span aria-hidden="true" class="icon icon-speed"></span>
        <span class="btn-content sr-only">Choisir la vitesse de lecture</span>
      </button>

      <div class="dropdown-menu" id="dropdown-speed">
        <ul class="dropdown-list">
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-0" data-rate="0.5" type="button">
              <span class="btn-content">0.5</span>
            </button>
          </li>
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-1" data-rate="0.75" type="button">
              <span class="btn-content">0.75</span>
            </button>
          </li>
          <li>
            <button
              aria-pressed="true"
              class="dropdown-item text-primary"
              id="rate-2"
              data-rate="1"
              type="button">
              <span aria-hidden="true" class="icon icon-check"></span>
              <span class="btn-content">Normal</span>
            </button>
          </li>
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-3" data-rate="1.25" type="button">
              <span class="btn-content">1.25</span>
            </button>
          </li>
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-4" data-rate="1.5" type="button">
              <span class="btn-content">1.5</span>
            </button>
          </li>
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-5" data-rate="1.75" type="button">
              <span class="btn-content">1.75</span>
            </button>
          </li>
          <li>
            <button aria-pressed="false" class="dropdown-item" id="rate-6" data-rate="2" type="button">
              <span class="btn-content">2</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</div>`;
