---
title: "Tableau de données ayant un titre"
---

Le titre d'un tableau de données peut être indiqué :

- Par le contenu d'un attribut ou d'une balise du tableau de données
- Par un passage de texte précédant ou suivant le tableau de données, et associé à celui-ci

Dans la mesure où il est bien correctement restitué et associé par les technologies d’assistance au tableau de données, le titre associé peut être :

- Dans une balise `<caption>` ;

- Dans un attribut WAI-ARIA aria-label ;

- Dans une balise associée au tableau de données via un attribut WAI-ARIA aria-labelledby sur le tableau.

Note : seule la balise `<caption>` étant complètement supporté par l’ensemble des technologies d’assistance, il est fortement recommandé de privilégier cette solution lors de la mise en œuvre afin d’éviter de nombreuses vérifications dans les différentes combinaisons prévues par l’environnement de test (ou « base de référence »).
