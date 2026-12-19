Lorsqu’une image est associée à une [légende](#legende-d-image), la note technique WCAG recommande de prévoir systématiquement un nom accessible (cf. critère 1.7). Dans ce cas, le critère 1.1 est non applicable.

Dans le cas d’une image vectorielle décorative (balise `<svg>`) qui serait affichée au travers d’un élément `<use href="…">` enfant de l’élément `<svg>`, le test 1.1.4 s’appliquera également à l’élément `<svg>` associé par le biais de l’élément `<use>`.

Si une image se trouve imbriquée dans une balise possédant un attribut aria-hidden="true", alors elle sera considérée comme étant masquée pour les technologies d’assistance.
