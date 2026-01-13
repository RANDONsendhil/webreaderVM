# FTElement

## Description

FTElement est une classe contenant diverses fonctions qui peuvent être utiles dans le développement des webcomposants.

## Paramètres et fonctionnalités

Regardez le fichier du projet sur git pour plus d'informations.

## Choix effectués (Architecture Decision Report)

### Base

Pour une question de performance, les webcomposants étant utilisés souvent de nombreuses fois dans la même page, il est plus intéressant de passer par un template général qui sera parsé une seule fois par page et sera uniquement cloné pour chaque composant.

### Gestion du style

France Travail ne souhaite pas que le design puisse être modifié, le but étant d'avoir des webcomposants qui permettent de facilement identifier l'image France Travail.
Le CSS officiel est chargé en entier par manque de capacité à pouvoir maintenir chaque CSS individuellement au vu de l'équipe Studio.

> Tous les webcomposants doivent posséder un ShadowRoot
> Tous les webcomposants doivent _soit_ charger le CSS officiel du Design System, _soit_ inclure leur CSS particulier dans le ShadowRoot.

Les webcomposants doivent être cachés en attendant le chargement complet du style CSS pour éviter des sauts de contenus et du visuel indésirable.
Les webcomposants les plus complexes doivent avoir un affichage skeleton en attendant l'affichage complet.

> Les webcomposants possèdent la classe "loading" au chargement, qui est retirée si le chargement du style se passe correctement
> La classe "loading" est transformée en "loading-error" si le chargement est KO après 10 secondes (choix arbitraire).
> Pour vérifier le bon chargement du style, le getter `cssLoaded` doit retourner vrai quand un style spécifique au webcomposant est appliqué via `computedStyle`.
> La vérification se fait toutes les 100ms, un essai à 500ms montrait que le temps ressenti de chargement était trop grand puisqu'une demi seconde s'écoulait entre chaque vérifications.
> L'URL de la feuille de style dépend de l'environnement et est variabilisé
> Par les règles du W3C, il n'est pas autorisé d'effectuer des modifications d'attributs sur le webcomposant au niveau du constructeur, c'est pour ça que le chargement se fait au niveau du `connectedCallback`.

### Gestion de l'initialisation

> L'initialisation des évènements est recommandée dans le constructeur par le W3C.
> Le HTML du ShadowRoot est ajouté dans le constructeur pour être disponible au plus tôt, permettant d'éviter des soucis de pré-chargements par les frameworks. Cela n'est **pas autorisé** si un jour le ShadowRoot devait être retiré.
> En conséquence, les références vers des éléments du ShadowRoot sont initialisées dans le constructeur, car les frameworks cherchent à initialiser avant l'insertion dans le DOM les webcomposants en appelant leurs propriétés.

CF le [guide mdn](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements#implementing_a_custom_element) il est recommandé de définir `connectedMoveCallback`, en effet les évènements sont initialisés dans le constructeur et supprimés dans `disconnectedCallback`, ce qui fait qu'en cas de déplacement les évènements sont supprimés (via `disconnectedCallback`) et pas réinitialisés (car le constructeur n'est pas appelé à nouveau). Pour éviter que `disconnectedCallback` soit appelé lors d'un déplacement, la définition de `connectedMoveCallback` même vide empêche ce comportement.

### Gestion des attributs et des propriétés

Selon le guide de [web.dev](https://web.dev/articles/custom-elements-v1?hl=fr#defining_a_new_element), les propriétés servent uniquement à mettre à jour les attributs. Ce sont les attributs qui font foi sur les actions à effectuer dans le webcomposant.
