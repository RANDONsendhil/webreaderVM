# Tests manuels

Ce fichier contient l'ensemble des tests manuels et visuels à effectuer sur le composant.

## Tests graphiques

### Tous les boutons ont un tooltip

1. Survoler chaque bouton.
2. Vérifier la présence d'un tooltip.

### Le bouton "Arrêter" est grisé quand non utilisable

1. Vérifier que le bouton "Arrêter" est grisé et n'est pas cliquable.
2. Lancer la lecture.
3. Vérifier que le bouton "Arrêter" est non grisé et est cliquable.
4. Mettre en pause.
5. Vérifier que le bouton "Arrêter" est grisé et n'est pas cliquable.

## Tests fonctionnels

### La lecture et la pause fonctionnent

1. Lancer la lecture.
2. Vérifier que la lecture fonctionne et que le texte sélectionné correspond à la lecture.
3. Pauser la lecture.
4. Vérifier que la lecture s'arrête (il peut y avoir un mot ou deux de décalage).
5. Reprendre la lecture.
6. Vérifier que la lecture reprend où elle s'était arrêtée.

### L'arrêt total de la lecture fonctionne

1. Lancer la lecture.
2. Clicker sur le bouton pour arrêter complètement la lecture.
3. Vérifier que la lecture s'arrête.
4. Lancer la lecture.
5. Vérifier que la lecture reprend au début.

### Le changement de débit fonctionne

1. Lancer la lecture.
2. Changer le débit.
3. Vérifier que la phrase est reprise au début avec le nouveau débit.
4. Vérifier que le nouveau débit est bien indiqué avec une couleur et une coche.
5. Tester d'autres débits.
6. Mettre en pause.
7. Changer le débit.
8. Reprendre la lecture.
9. Vérifier que la phrase est reprise au début avec le nouveau débit.

### Le changement de paragraphe fonctionne

1. Lancer la lecture.
2. Cliquer sur le bouton pour aller au paragraphe suivant.
3. Vérifier que le paragraphe suivant est lu.
4. Cliquer sur le bouton pour aller au paragraphe précédent.
5. Vérifier que le paragraphe précédent est lu.

## Tests clavier

### Le focus est visible pour chaque élément

### Chaque action peut être réalisée au clavier

...

## Tests technologies d'assistance

...
