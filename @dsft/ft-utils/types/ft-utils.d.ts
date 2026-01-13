/**
 * Convertit une chaîne en nombre (reçue par un attribut / propriété)
 * Si la conversion échoue, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du bcomposant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export declare function checkInt(value: unknown, name: string, attributeName: string, fallback: number): number;
/**
 * Convertit une chaîne en booléen (reçue par un attribut / propriété)
 * Si la conversion échoue, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export declare function checkBoolean(value: unknown, name: string, attributeName: string, fallback: boolean): boolean;
/**
 * Convertit une chaîne en enum (reçue par un attribut / propriété)
 * Si la valeur n'est pas trouvée dans l'enum, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param enumValues Valeurs de l'enum
 * @param fallback Valeur de fallback
 */
export declare function checkEnum<T>(value: unknown, name: string, attributeName: string, keys: string[], fallback: keyof T): keyof T;
/**
 * Convertit une chaîne en objet JSON (reçue par un attribut / propriété)
 * Si la valeur n'est pas un JSON valide, un message est affiché dans la console et une valeur par défaut est retournée
 * @param value Valeur à parser
 * @param name Nom du composant
 * @param attributeName Nom de l'attribut recevant la valeur
 * @param fallback Valeur de fallback
 * @returns La valeur parsée ou le fallback
 */
export declare function checkJSON(value: unknown, name: string, attributeName: string, fallback: any): any;
/**
 * A partir d'une chaîne avec des tirets, retourne une nouvelle chaîne en camelCase (ex: ft-tooltip-directive > ftTooltipDirective)
 * @param str Chaîne à modifier
 * @returns Chaîne en camelCase
 */
export declare function toCamelCase(str: string): string;
/**
 * Génère un identifiant unique dans le contexte de la racine
 * @param prefix Préfixe de l'identifiant
 * @param $root Racine du contexte
 * @returns Identifiant généré
 */
export declare function generateUID(prefix: string, $root?: Document | ShadowRoot): string;
/**
 * Affiche un warning formatté dans la console avec le nom de l'élément d'où vient le warning
 * @param name Nom de l'élément d'où vient le warning
 * @param message Message
 * @param error Stack d'erreur supplémentaire
 */
export declare function warn(name: string, message: string, error?: Error): void;
/**
 * Permet d'indiquer qu'une fonctionnalité est devenue obsolète, et par quoi la remplacer.
 * @param name Nom du webcomposant / de la directive affectée
 * @param deprecated Fonctionnalité devenue obsolète
 * @param replacement Par quoi remplacer la fonctionnalité
 * @param startDate Date de démarrage de l'obsolescence
 */
export declare function deprecate(name: string, deprecated: string, replacement: string, startDate: Date): void;
/**
 * Parcours l'arbre du DOM vers le haut pour trouver si un élément est contenu dans un autre élément. Traverse les ShadowRoot.
 * Note: ne fonctionne pas pour les slots
 * @param $element Elément à chercher
 * @param $container Conteneur dans lequel on souhaite savoir si l'élément existe
 * @returns Vrai si l'élément est dans le conteneur quel que soit le nombre de ShadowRoot au-dessus, faux sinon
 */
export declare function isInContainer($element: Element, $container: Node): boolean;
/**
 * Test si un élément est dans le contenu slotté d'un ShadowRoot
 * @param $element Elément à chercher
 * @param $container ShadowRoot dans lequel chercher
 * @returns Vrai si l'élément est dans un slot, faux sinon
 */
export declare function isInSlot($element: Element, $container: Element): boolean;
export declare const FTUtils: {
    checkInt: typeof checkInt;
    checkBoolean: typeof checkBoolean;
    checkEnum: typeof checkEnum;
    checkJSON: typeof checkJSON;
    toCamelCase: typeof toCamelCase;
    generateUID: typeof generateUID;
    warn: typeof warn;
    deprecate: typeof deprecate;
    isInContainer: typeof isInContainer;
    isInSlot: typeof isInSlot;
};
