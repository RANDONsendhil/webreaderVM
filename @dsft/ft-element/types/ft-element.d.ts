export declare abstract class FTElement extends HTMLElement {
    static STYLE_URL: string;
    /** True quand le webcomposant a son DOM injecté */
    protected _htmlInjected: boolean;
    /** Récupère les valeurs d'attributs passées avant le rendu du DOM */
    protected _attrBuffer: any;
    constructor(tmpl: HTMLTemplateElement);
    /** Enregistre les attributs obervables = paramètres du composant */
    static get observedAttributes(): string[];
    /** Ajoute le style du Design System, initialise les paramètres et appelle la fonction d'initialisation */
    connectedCallback(): void;
    /** Suppression des évènements quand le composant est détruit, tous les évènements doivent être supprimés. */
    disconnectedCallback(): void;
    /**
     * Appelée quand le webcomposant est déplacé uniquement
     * Permet d'assurer que disconnected et connected ne sont pas effectués lors d'un déplacement du webcomposant,
     * ce qui supprimerait les listeners sans les remettre
     */
    connectedMoveCallback(): void;
    /**
     * Observation des modifications d'attributs.
     *  - Quand la nouvelle valeur est identique à l'ancienne, ne fait rien
     *  - Quand le composant n'est pas encore connecté au HTML, stock la valeur de l'attribut dans la configuration initiale.
     *  - Quand le composant est connecté au HTML, change le paramètre du même nom que l'attribut.
     * @param name - Nom de l'attribut modifié
     * @param oldValue - Ancienne valeur de l'attribut
     * @param newValue - Nouvelle valeur de l'attribut
     */
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
    /** Initialisation des références HTML contenues dans le shadowRoot uniquement */
    protected abstract _initHTMLRefs(): void;
    /** Initialisation des évènements */
    protected abstract _initEvents(): void;
    /**
     * Initialisation du webcomposant
     * - Ne doit pas contenir d'actions sur le DOM standard (enfants, attributs du webcomposant)
     * - Ne doit pas contenir les initialisations d'évènements
     * - Ne doit pas contenir l'initialisation des références HTML
     */
    protected abstract _init(): void;
    /** Retourne vrai si le CSS est correctement chargé dans le webcomposant */
    abstract get _cssLoaded(): boolean;
    /**
     * Actions à effectuer pour chaque paramètre (attribut) du webcomposant qui est modifié
     * @param name - Nom de l'attribut modifié
     * @param oldValue - Ancienne valeur de l'attribut
     * @param newValue - Nouvelle valeur de l'attribut
     */
    protected abstract _attributesActions(name: string, oldValue: string | null, newValue: string | null): void;
    /** Ajoute les thèmes CSS du CDN Studio */
    protected _loadCSS(): void;
    /**
     * Emet un évènement personnalisé
     * @param type Nom de l'évènement
     * @param autres Paramètres standard d'un évènement
     * @returns L'évènement envoyé pour pouvoir vérifier son annulation
     */
    protected _emit(type: string, { bubbles, composed, cancelable, ...options }?: CustomEventInit): Event;
    /**
     * Transforme une propriété en attribut
     * @param attrName Nom de l'attribut
     * @param value Valeur passée à la propriété
     * @param booleanAttr Indique si l'attribut est de type booléen (dont la présence ou l'absence détermine la valeur)
     */
    protected _propertyToAttribute(attrName: string, value: unknown, booleanAttr?: boolean): void;
}
