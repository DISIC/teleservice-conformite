---
title: "Mécanisme de remplacement"
---

Un mécanisme de remplacement est un dispositif permettant à l’utilisateur d’accéder à une version de l’application avec certains paramètres (généralement d’affichage) modifiés (par exemple, les couleurs de police et de fond).

Pour le web, le mécanisme est généralement basé sur CSS, permettant à la personne utilisatrice de remplacer du texte par du texte en image et inversement sur le principe du style switcher. Le mécanisme peut utiliser un langage de script côté serveur ou un langage de script côté client.

Pour les applications mobiles, ce mécanisme peut être fourni par la plateforme elle-même ou par l’application. Lorsque la plateforme possède un mécanisme de remplacement robuste, les auteurs doivent privilégier son utilisation à un mécanisme de remplacement propre à l’application.

Les plateformes proposent aux personnes utilisatrices plusieurs mécanismes de remplacement. L’activation de ces mécanismes de remplacement est détectable par les applications qui peuvent en retour servir des informations et présentations particulières.

#### Mécanismes de remplacement disponibles dans iOS

- **Augmenter le contraste** : L’option est disponible depuis le chemin : Réglages > Accessibilité > Affichage et taille du texte > Augmenter le contraste. Lorsqu’elle est activée, cette option permet de charger des styles différents qui auraient été définis par l’auteur pour cette option précise afin d’offrir une version plus contrastée aux personnes utilisatrices qui en auraient besoin. De plus, cette option permet d’augmenter le contraste des composants natifs d’iOS comme les boutons switch.
- **Différencier sans couleur** : L’option est disponible depuis le chemin : Réglages > Accessibilité > Affichage et taille du texte > Différencier sans couleur. Lorsqu’elle est activée, cette option permet de charger des informations visuelles supplémentaires autres que la couleur (par exemple, forme ou taille) qui auraient été définies par l’auteur pour cette option précise afin de mettre en évidence un élément graphique dont la mise en couleur est porteuse d’information (un bouton actif par exemple).

#### Mécanismes de remplacement disponibles dans Android

Il n’existe pas de mécanisme de remplacement dans Android équivalent à ceux d’iOS, ou qui soit suffisamment robuste.

Le mécanisme de remplacement disponible sur Android (« **Texte avec contraste élevé** ») est encore expérimental. Son utilisation n’est pour l’instant pas recommandée.

#### Autres mécanismes de remplacement non délivrés par les plateformes

Lorsque la plateforme ne propose pas de mécanisme de remplacement pour certains paramètres, l’application peut en proposer depuis son interface.

Pour les documents bureautiques, méthode qui permet à la personne utilisatrice d’obtenir une version du document avec des contrastes suffisants.

La version alternative peut être proposée sous la forme d’un document aux formats bureautique (DOCX, ODT, PDF) ou HTML.

Le document alternatif doit être consultable à partir du document PDF original sous la forme d’un lien de téléchargement ou permettant d’afficher la page dans un navigateur lorsqu’il s’agit d’un document au format HTML
