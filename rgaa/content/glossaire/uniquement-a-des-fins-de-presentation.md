---
title: "Uniquement à des fins de présentation"
---

Utilisation des éléments d’interface pour une finalité différente de celle prévue dans les spécifications.

Notamment en HTML WAI-ARIA propose un rôle présentation permettant de supprimer la sémantique d’un élément tout en conservant son apparence visuelle. L’utilisation du rôle présentation peut être requise lorsque l’on utilise un [motif de conception](#motif-de-conception) WAI-ARIA.

Exemples :

Exemple 1 : Pour un élément `<h1 role="presentation">`Titre`</h1>` le texte sera correctement restitué mais son rôle de titre ne le sera plus.

Exemple 2 : utilisation des éléments de titre (balise h en HTML, style de titre en traitement de texte…) à seule fin de créer un effet typographique ; utilisation du bloc de citation (balise `<blockquote>` en HTML…) à seule fin de mettre un paragraphe en retrait, etc.

Exemple 3 : l’utilisation d’éléments `<div>` ou `<span>` ou d’un ou plusieurs éléments `<br>` (en HTML) ou sauts de ligne vides (en bureautique) pour simuler visuellement un paragraphe est considérée comme non conforme et invalide le critère.

Exemple 4 (mobile) : une utilisation détournée dans une application pourrait être l’utilisation d’un élément interactif (bouton par exemple) comme texte simple.
