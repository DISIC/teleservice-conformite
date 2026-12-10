---
title: "Prise de focus"
---

La prise de focus est l’état renvoyé par un élément qui reçoit l’attention suite à une action de la personne utilisatrice.

Il y a plusieurs moyens de donner le focus à un élément :

- en activant l’élément par un dispositif de pointage (au toucher sur l’écran ou avec une souris par exemple) ;
- en atteignant l’élément par une touche d’un clavier physique (tabulation, flèche de direction) ou un mécanisme qui simule cet appui ;
- en atteignant l’élément en utilisant un commutateur externe (switch, joystick) pour une application mobile ;
- En activant l’élément par un raccourci clavier (accesskey) pour le web.

**Le critère 10.5 ne s’intéresse qu’au focus du clavier (tabulation, majuscule + tabulation, raccourci clavier).**

Certains éléments reçoivent nativement le focus, par exemple : `<a href>`, `<area href>`, `<button>`, `<input>`, `<object>`, `<select>`, `<label>`, `<legend>`, `<optgroup>`, `<option>` et `<textarea>`. Le comportement de l’élément, lors de la prise de focus, dépend de sa nature ; un lien, par exemple, devra être activé après la prise de focus (sauf utilisation de script). En revanche, un élément de formulaire, comme `<textarea>`, devra autoriser la saisie suite à la prise de focus. Les éléments `<label>` et `<legend>` ne reçoivent la prise de focus que via le pointeur souris. Pour l’élément `<label>`, le comportement attendu est de transférer la prise de focus sur l’élément qui lui est associé.

Note 1 : la spécification WAI-ARIA étend le rôle attribué à l’attribut tabindex en définissant que tout élément HTML peut acquérir la possibilité de recevoir le focus en lui attribuant la valeur tabindex="0". En revanche, aucun comportement n’est attribué via la seule présence de tabindex. Lorsque la valeur d’un élément recevant le focus est définie à tabindex=-1, celui-ci est retiré du plan de tabulation car a prise de focus est inhibée. L’utilisation de tabindex, conformément à la spécification WAI-ARIA, peut valider certains tests relatifs à la gestion du focus de tabulation, notamment.

Note 2 : l’indication visuelle du focus du navigateur ne doit pas être supprimée ou dégradée sauf si un style du focus défini par l’auteur est visible et suffisamment contrasté au regard du [critère 3.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3.3).
