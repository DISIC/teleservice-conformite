Les technologies d’assistance ne restituent pas le contenu masqué via les propriétés :

- display avec la valeur none (display: none) ;

- visibility avec la valeur hidden (visibility: hidden) ;

- font-size avec la valeur 0 (font-size:0) ;

- Attribut HTML5 hidden ;

- Attribut HTML5 inert ;

- Attribut WAI-ARIA aria-hidden="true".

Sauf si le contenu contrôlé par aria-hidden n’a pas vocation à être restitué par les technologies d’assistance, la valeur de l’attribut aria-hidden doit être cohérente avec l’état affiché ou masqué du contenu à l’écran.

Il est possible d’avoir des situations où un contenu contrôlé par hidden ou aria-hidden se trouve momentanément dans un état incohérent avec le statut affiché ou masqué du contenu, par exemple si l’on désire rendre disponible un élément, mais que son affichage à l’écran reste dépendant d’une action ultérieure. Dans ce cas, c’est l’état final du contenu qui doit être considéré.
