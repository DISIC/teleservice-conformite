# Notes de révision du RGAA 4.1.2 vers 5.0

Le RGAA 5 pour le web est le référentiel d’accessibilité français. Il met à jour le RGAA 4.1.2.
Cette mise à jour a été réalisée afin de :

- Intégrer les nouveautés du WCAG 2.2 et la norme européenne EN 301 549 v4.1.1.
- Faire évoluer l’existant pour actualiser, simplifier et réorganiser le référentiel.

Ce document présente les modifications entre le RGAA 4.1.2 et le RGAA 5 pour le web.
Il se concentre sur les modifications de fond :

- **Ajout de critères** : 26 nouveaux critères (exemple 10.13 « La taille de la cible pour les éléments interactifs est d'au moins 24px par 24px (hors cas particuliers) »)
- **Fusion de critères** : 3 critères concernés (exemple : le critère 3.1 du RGAA 5 est issu des critères 3.1 et 10.6 du RGAA 4)
- **Tests modifiés :** 40 critères concernés (exemple : ajout ou suppression d'un test, d'un cas particulier ou d'une note technique).

Cette note de version ne rentre pas dans les détails des modifications de ce type :

- **Renumérotation** : certains critères ont changé de numéro, pour une meilleure structuration.
- **Formulation** : Tous les libellés des critères ont été reformulés en phrases affirmatives.
- **Simplification** : Certaines tournures ont été simplifiées.

Ainsi, les critères dont seule la formulation a été revue, et qui conservent le même fond, ne seront pas présentés dans cette page. Toutefois, en complément de cette note de version, nous fournissons les fichiers de correspondances :

- Correspondance des critères (entre RGAA 5 et RGAA 4.1.2) - à venir
- Correspondance des tests (entre RGAA 5 et RGAA 4.1.2) - à venir

## 1. Images

Au-delà des reformulations des critères, certains ont été renumérotés. Concernant les tests, les changements apportés concernent principalement une actualisation du contenu.

### 1.1 Chaque image décorative est ignorée par les technologies d’assistance

- Modification des tests 1.1.1 et 1.1.2 : ajout de la mention

> et est dépourvue des attributs title, aria-label et aria-labelledby" à la condition "balise possède un role="presentation"

- Modification du test 1.2.4 :
  - Suppression de la condition "La balise et ses enfants sont dépourvus d'alternative textuelle."
  - Suppression de la mention de la balise `<desc>`
- Ajout d'un test :

> 1.1.7 Chaque image décorative sans légende affichée via les styles est-elle ignorée par les technologies d'assistance ?

### 1.2 Chaque image informative possède un nom accessible

- Suppression d'un test :

> 1.1.3 : Chaque bouton de type image (balise <input> avec l'attribut type="image") a-t-il une alternative textuelle ?

### 1.3 Le nom accessible de chaque image informative est pertinent (hors cas particuliers)

- Ajout d'un test

> 1.3.9 Pour chaque image informative affichée via les styles ayant une alternative textuelle, cette alternative est-elle pertinente (hors cas particuliers) ?

- Suppression d'un test

> 1.3.3 : Pour chaque bouton de type image (balise avec l'attribut type=""image""), ayant une alternative textuelle, cette alternative est-elle pertinente (hors cas particuliers) ?
>
> - S'il est présent, le contenu de l'attribut alt est pertinent.
> - S'il est présent, le contenu de l'attribut title est pertinent.
> - S'il est présent, le contenu de l'attribut WAI-ARIA aria-label est pertinent.
> - S'il est présent, le passage de texte associé via l'attribut WAI-ARIA aria-labelledby est pertinent.

### 1.4 Chaque image informative complexe a une description détaillée

- Modification des test 1.4.1, 1.4.2, 1.4.3 : ajout d'une condition

> - Il existe une description détaillée disponible avec l'attribut aria-describedby.

- Ajout du test 1.4.8

> 1.4.8 Chaque image informative affichée via les styles, qui nécessite une description détaillée, vérifie-t-elle une de ces conditions ?
>
> - Il existe une alternative textuelle contenant la référence à une description détaillée adjacente à l’image.
> - Il existe un lien ou bouton contenant l'élément lui même ou adjacent permettant d’accéder à la description détaillée.

- Suppression de 2 tests (1.6.6 et 1.6.8 du RGAA) sur les images bitmap (balise `canvas`) et vectorielle (balise `svg`)

### 1.5 La description détaillée de chaque image informative complexe est pertinente

- Modification du test 1.5.1 (1.7.1 dans le RGAA 4) : suppression de la condition

> - La description détaillée via l’adresse référencée dans l’attribut longdesc est pertinente

- Modification du test 1.5.2 (1.7.2 dans le RGAA 4) : ajout de la mention "adjacence" pour les description détaillée contenu dans une balise desc
- Ajout du test 1.5.6

> 1.5.6 Chaque image informative affichée via les styles, ayant une description détaillée, vérifie-t-elle ces conditions ?
>
> - La description détaillée dans la page et signalée par l’alternative textuelle est pertinente.
> - La description détaillée, fournie via un lien ou via un bouton contenant l'élément ou lui étant adjacent, est pertinente.

### 1.6 Chaque image texte informative est, en l'absence d'un mécanisme de remplacement, remplacée par du texte stylé (hors cas particuliers)

- Ajout d'un cas particulier

> Pour ce critère, il existe une gestion de cas particulier lorsque le texte fait partie du logo, d’une dénomination commerciale, d’un CAPTCHA, d’une image-test ou d’une image dont l’exactitude graphique serait considérée comme essentielle à la bonne transmission de l’information véhiculée par l’image. Dans ces situations, le critère est non applicable pour ces éléments.

- Ajout d'une note technique

> Le texte dans les images vectorielles étant du texte réel, il n’est pas concerné par ce critère.

### 1.7 Chaque légende d'image est correctement reliée à l'image correspondante

- Modification du test 1.7.1 à 1.7.5 (issu des tests 1.9.1 à 1.9.5 dans le RGAA 4) : suppression des conditions

> - La balise `figure` possède un attribut WAI-ARIA role="figure" ou role="group".
> - La balise `figure` possède un attribut WAI-ARIA aria-label dont le contenu est identique au contenu de la légende.

## 2. Cadres

Les critères ont été reformulés. Des tests ont été actualisés.

### 2.1 Chaque cadre a un titre

- Modification du test 2.1.1 : ajout d'une condition

> - Le cadre a un attribut aria-label ou un aria-labelledby

### 2.2 Chaque titre de cadre est pertinent

- Modification du test 2.1.2 : suppression de la mention "ayant un attribut title"

## 3. Couleurs

Au-delà des reformulations des critères, un critère a été fusionné. Les évolutions des tests concernent principalement l'ajout de notes techniques ou précisions des cas particuliers.

### 3.1 L’information ne doit pas être donnée uniquement par la couleur

- Fusion avec le critère 10.6 du RGAA 4
- Ajout d'une note technique

> Si les modes clair et sombre sont mis à disposition (prefers-color-scheme: dark/light), alors les deux modes doivent être vérifiés et conformes. Les préférences configurées par la personne utilisatrice ne sont pas concernées.

### 3.2 Le contraste entre la couleur du texte et celle de son arrière-plan est suffisamment élevé (hors cas particuliers)

- Ajout d'une note technique

> Si les modes clair et sombre sont mis à disposition (prefers-color-scheme: dark/light), alors les deux modes doivent être vérifiés et conformes. Les préférences configurées par la personne utilisatrice ne sont pas concernées.

- Suppression du test 3.2.5

> Dans le mécanisme qui permet d'afficher un rapport de contraste conforme, le rapport de contraste entre le texte et la couleur d’arrière-plan est-il suffisamment élevé ?

### 3.3 Les couleurs utilisées dans les composants d'interface et les éléments graphiques qui transmettent une information sont suffisamment contrastées (hors cas particuliers)

- Ajout d'une note technique

> Les images légendées doivent par ailleurs respecter le critère 1.1 et le critère 1.3 relatifs aux images porteuses d’information.

- Modification du cas particulier : suppression de la condition

> - Élément graphique ou parties d'élément graphique dynamiques dont le contraste au survol / focus est suffisant.

- Modification du test 3.3.3 : reformulation de "couleurs contigûes" par "chaque paire de couleur"

## 4. Multimédia

Cinq nouveaux critères ont été rajoutés : 4 à propos des sous-titres et un sur l'audiodescription. Certains tests ont été revus et simplifiés.

### 4.2 Chaque son déclenché automatiquement est contrôlable par la personne utilisatrice

- Modification du test 4.2.1 (issu du test 4.10.1 du RGAA 4) : ajout de la mention "action simple" dans le glossaire

### 4.3 Chaque média temporel a, si nécessaire, les fonctionnalités de contrôle de sa consultation

- Ajout d'une note technique

> Les contrôles ne doivent pas être masqués par les sous-titres et doivent être atteignables par tout dispositif de pointage.
> Les sous-titres incrustés ne sont pas concernés.

### 4.4 Pour chaque média temporel synchronisé pré-enregistré qui dispose d’une piste de sous-titres synchronisés ou d’une audiodescription, les fonctionnalités de contrôle de ces alternatives sont présentées au même niveau que les fonctionnalités principales

- Nouveau critère

### 4.6 La transcription textuelle de chaque média temporel pré-enregistré (seulement audio, seulement vidéo, ou synchronisé) est pertinente (hors cas particuliers)

- Modification du test 4.6.2 : simplification du test

> 4.6.2 La transcription textuelle de chaque média temporel pré-enregistré seulement vidéo est pertinente

- Modification du test 4.6.3 : simplification du test

> 4.6.3 La transcription textuelle de chaque média temporel pré-enregistré synchronisé est pertinente

### 4.8 Les sous-titres synchronisés de chaque média temporel synchronisé sont pertinents

- Modification du test 4.8.1 (issue du test 4.4.1 du RGAA 4) :
  - ajout de la condition "- Les sous-titres sont dans la langue de la vidéo "
  - ajout de la mention "correctement" sur la synchronisation des sous-titres
- Ajout du tests 4.8.2

> 4.8.2 Pour chaque média temporel synchronisé en direct ayant des sous-titres synchronisés, une piste de sous-titres au moins respecte-t-elle ces conditions (hors cas particuliers) ?
>
> - Les sous-titres sont dans la langue de la vidéo ;
> - Les sous-titres sont pertinents ;
> - Les sous-titres sont correctement synchronisés.

- Ajout du test 4.8.3

> 4.8.3 Pour chaque média temporel ayant des sous titres synchronisés, aucun contenu additionnel ne les masque. Cette règle est-elle respectée ?

### 4.9 Pour chaque fonctionnalité qui transmet, convertit ou enregistre un média temporel synchronisé pré-enregistré qui possède une piste de sous-titres, à l’issue du processus, les sous-titres sont correctement conservés

Nouveau critère

### 4.10 Pour chaque média temporel synchronisé ayant des sous-titres et en présence d’une fonctionnalité permettant de modifier l'apparence des sous-titres, la personne utilisatrice peut contrôler la présentation de ceux-ci selon ses besoins individuels

Nouveau critère

### 4.11 Si le média temporel synchronisé pré-enregistré possède une piste audio dédiée à la traduction des sous-titres, la vocalisation est activable et contrôlable

Nouveau critère

### 4.14 Pour chaque fonctionnalité qui transmet, convertit ou enregistre un média temporel synchronisé pré-enregistré avec une audiodescription synchronisée, à l’issue du processus, l’audiodescription est correctement conservée

Nouveau critère

### 4.18 Chaque média temporel ou non temporel purement décoratif est ignoré par les technologies d'assistance

- Refonte du critère 4.18.1 à partir des critères 4.13.1 et 4.13.2 du RGAA 4

## 5. Tableaux

Au-delà de la reformulation des critères, certains tests ont été modifiés.

### 5.1 Chaque tableau de données complexe a un résumé

- Modification du test 5.1.1 : ajout de précisions sur la sémantique du résumé
- Modification de la note technique : ajout de la mention

> Si l'apparence visuelle du résumé est problématique, il est possible de le cacher à l'aide des balises details et summary.

### 5.6 Chaque cellule d'un tableau de données est correctement reliée à ses en-têtes de ligne ou de colonne (hors cas particuliers)

- Ajout du test 5.6.6

> 5.6.6 Pour chaque contenu de balise s’appliquant à un groupe de colonnes ou de lignes et possédant un attribut scope, la balise vérifie-t-elle une de ces conditions ?
>
> - La balise possède un attribut scope avec la valeur rowgroup pour les groupes d’en-têtes de ligne.
> - La balise possède un attribut scope avec la valeur colgroup pour les groupes d’en-têtes de colonne.

- Suppression du cas particulier
- Modification de la note technique

> Le tableau de données peut être réalisé par un role="grid"

### 5.8 Chaque tableau de mise en forme ne doit pas utiliser d’éléments propres aux tableaux de données

- Modification du test 5.8.1 : suppression des mentions "n’a pas d’attribut summary (sinon vide) " et "`colgroup`" concernant les tableaux de mise en forme

## 6. Liens

Au-delà de la reformulation des critères, certains tests ont été modifiés.

### 6.2 Chaque lien est explicite

- Ajout d'un test :

> 6.2.6 Chaque lien identique a-t-il les mêmes fonction et destination (hors cas particuliers) ?

- Ajout d'une note technique

> Lorsque l’intitulé visible est complété par une autre expression dans le nom accessible :
> WCAG insiste sur le placement de l’intitulé visible au début du nom accessible sans toutefois réserver l’exclusivité de cet emplacement ;
> WCAG considère comme un cas d’échec une correspondance non exacte de la chaîne de caractères de l’intitulé visible au sein du nom accessible.
> Par exemple, si l’on considère l’intitulé visible « Commander maintenant » complété dans le nom accessible par l’expression « produit X», on peut avoir les différents cas suivants :
> « Commander maintenant produit X » est valide (bonne pratique) ;
> « Produit X : commander maintenant » est valide ;
> « Commander produit X maintenant » est non valide.

## 7. Scripts et composants d'interfaces

Au-delà de la reformulation des critères, certains tests ont été modifiés.

### 7.1 Chaque composant d’interface est, si nécessaire, compatible avec les technologies d’assistance (hors cas particuliers)

- Modification du test 7.1.3 :
  - Suppression de "script qui génère ou contrôle"
  - Ajout d'une condition "- Un composant d’interface accessible répondant aux 3 conditions ci-dessus est présent dans la page."
- Ajout du test 7.1.4 :

> 7.1.4 Chaque composant qui possède une alternative compatible avec les technologies d’assistance, vérifie-t-il une de ces conditions :
>
> - L’alternative est adjacente au composant ;
> - L’alternative est accessible via un lien ou bouton adjacent ;
> - Un mécanisme permet de remplacer le composant par son alternative.

- Ajout d'une note technique :

> Le critère 7.1 implémente la notion de « compatible avec les technologies d’assistance » telle que définie par les WCAG, ainsi que le recours à WAI-ARIA pour rendre un composant ou une fonctionnalité accessible. Le bon usage de WAI-ARIA est vérifié via les tests 7.1.1, 7.1.2, 7.1.3.
> Note importante : dans un environnement HTML5, beaucoup de composants peuvent nécessiter JavaScript pour fonctionner ; en conséquence la fourniture d’une alternative à un composant JavaScript qui ne pourrait pas être rendu accessible devra bénéficier d’une méthode spécifique au composant en cause, permettant de le remplacer par une alternative accessible (et de le réactiver). Cela signifie que la désactivation de JavaScript pour l’ensemble de la page ne sera pas acceptée comme une méthode valable, à moins qu’elle ne remette pas en cause l’utilisation des autres composants.

### 7.3 Chaque composant d’interface est atteignable et contrôlable par le clavier et tout dispositif de pointage (hors cas particuliers)

- Fusion avec les critères 10.14 et 12.11 du RGAA 4
- Ajout de cas particuliers

> Il existe une gestion de cas particuliers lorsque la fonctionnalité dépend de l’utilisation d’un gestionnaire d’événement sans équivalent universel ; par exemple, une application de dessin à main levée ne pourra pas être rendue contrôlable au clavier. Dans ces situations, le critère est non applicable.

- Ajout d'une note technique

> Le test 7.3.5 adresse les situations où un contenu additionnel contient des composants d’interface avec lesquels il doit être possible d’interagir au clavier. Par exemple, une infobulle personnalisée qui propose un lien dans son contenu.

### 7.4 La personne utilisatrice est avertie ou a le contrôle de chaque changement de contexte

- Ajout du test 7.4.2

> 7.4.2 La prise de focus d'un élément ne doit pas déclencher de changement de contexte. Cette règle est-elle respectée ?

## 8. Éléments obligatoires

Au-delà de la reformulation des critères, et du changement de numérotation pour certains critères, aucun changement de fond n'a été apporté.

## 9. Structuration

Au-delà de la reformulation des critères, certains tests ont été modifiés.

### 9.1 L’information est structurée par l’utilisation appropriée de titres

- Modification du test 9.1.1 : reformulation de "hiérarchie pertinente" en "passage de texte constitutant un titre"
- Suppression de la note technique

### 9.2 La structure du document est cohérente (hors cas particuliers)

- Modification du test 9.2.1 : introduction du concept de "rôle calculé"
- Ajout du test 9.2.2 :

> 9.2.2 La structure du document vérifie-t-elle ces conditions?
>
> - La structure du document utilise un seul élément visible avec le rôle calculé de main.
> - La structure du document utilise un seul élément visible avec le rôle calculé de banner.
> - La structure du document utilise un seul élément visible avec le rôle calculé de contentinfo.

- Ajout du test 9.2.3 :

> 9.2.3 Chaque élément <header> n'a pas d'attribut WAI-ARIA role="banner" s’il est imbriqué dans un élément ayant un rôle calculé article, complementary, main, navigation ou section, cete règle est-elle respectée ?

- Ajout du test 9.2.4 :

> 9.2.4 Chaque élément <footer> n'a pas d'attribut WAI-ARIA role="contentinfo" s’il est imbriqué dans un élément ayant un rôle calculé article, complementary, main, navigation ou section, cette règle est-elle respectée ?

- Suppression de la note technique et du cas particulier

## 10. Présentation

Deux nouveaux critères ont été ajoutés (10.6 et 10.13) issus du WCAG 2.2. Au niveau des tests, certains ont été actualisés.

### 10.1 Les feuilles de styles sont utilisées pour contrôler la présentation de l’information

- Modification du test 10.1.3 : ajout d'une condition :

> - Les espaces ne sont pas utilisés pour augmenter l’espacement intermots par leur répétition

### 10.2 Le contenu visible porteur d’information est restitué aux technologies d’assistance

- Reformulation du test 10.2.1 :

> 10.2.1 Le contenu visible porteur d’information est-il restitué aux technologies d’assistance ?

### 10.3 Le contenu est restitué dans un ordre qui permet sa compréhension au travers de technologies d'assistance

- Reformulation du test 10.3.1 :

> 10.3.1 Le contenu est-il restitué dans un ordre qui permet sa compréhension au travers de technologies d'assistance ?

### 10.4 Le texte peut être redimensionné jusqu’à 200% sans l’aide d’une technologie d’assistance et sans perte de contenu ou de fonctionnalité (hors cas particuliers)

- Modification du cas particulier : ajout d'une condition

> - Le texte au sein d’une balise <canvas>.

### 10.6 Chaque composant d'interface recevant le focus est au minimum partiellement visible (hors cas particuliers)

Nouveau critère

### 10.8 Les contenus cachés et les éléments décoratifs sont ignorés par les technologies d’assistance

- Ajout du test 10.8.2

> 10.8.2 Chaque contenu décoratif est-il ignoré par les technologies d'assistance ?

### 10.11 Les contenus peuvent être présentés sans perte d’information ou de fonctionnalité et sans avoir recours à un double défilement vertical et horizontal (hors cas particuliers)

- Modification du cas particulier : ajout d'une précision

> L’objectif de ce critère est de garantir un défilement dans une unique direction pour une lecture facilitée selon le sens de l’écriture.

- Ajout d'une note technique

> 320 pixels CSS équivaut à une largeur d’affichage initiale de 1280 pixels CSS avec un zoom de 400 %. Pour un contenu Web conçu pour défiler horizontalement (par exemple, avec du texte vertical), la valeur de 256 pixels CSS équivaut à une hauteur d’affichage initiale de 1024 pixels CSS avec un zoom de 400 %.
>
> Lorsqu’il est ici question de pixel, il s’agit du pixel CSS tel que défini par le W3C https://www.w3.org/TR/css3-values/

### 10.12 Les propriétés d’espacement du texte peuvent être redéfinies par la personne utilisatrice sans perte de contenu ou de fonctionnalité (hors cas particuliers)

- Ajout de notes techniques

> Il n’est pas obligatoire d’utiliser ces valeurs d’espacement du texte. L’exigence consiste à s’assurer que, lorsqu’un utilisateur modifie l’espacement du texte défini par l’auteur, le contenu ou la fonctionnalité ne soient pas perdus.

> Dans certaines langues, les systèmes d’écriture utilisent des paramètres d’espacement de texte différents, tels que l’indentation au début des paragraphes. Les auteurs sont encouragés à suivre les recommandations disponibles à l’échelle locale pour améliorer la lisibilité et la clarté du texte dans leur propre système d’écriture.

### 10.13 La taille de la cible pour les éléments interactifs est d'au moins 24px par 24px (hors cas particuliers)

Nouveau critère

## 11. Formulaires

Au-delà de la reformulation des critères, certains tests ont été modifiés. Un nouveau critère a été ajouté pour simplifier.

### 11.1 Chaque champ a une étiquette visible et un nom accessible

- Modification du critère 11.1.1 (issu du critère 11.1.3 du RGAA 4) : ré-écriture et simplification

> 11.1.1 Chaque champ de formulaire permettant de connaître la nature, le type ou le format des informations attendues possède-t-il une étiquette visible en vérifiant une de ces conditions ?
>
> - Un passage de texte visible adjacent est présent
> - Un bouton visible adjacent est présent
> - Un label visible adjacent est présent

- Ajout d'une note :

> Un libellé identique mais rendu visible à l’aide de techniques différentes suivant p. ex. l’état de focus du champ est acceptable au regard du critère. Notamment la combinason d’un texte de placeholder qui joue le rôle d’étiquette visible qui disparaît au focus et d’une étiquette rendue visible au focus respecte l’attendu.

- Modification du test 11.1.2 (issu du test 11.1.1 du RGAA 4) :
  - Suppression des conditions

> - Le champ de formulaire possède un attribut title.
> - Un bouton adjacent au champ de formulaire lui fournit une étiquette visible et un élément <label> visuellement caché ou un attribut WAI-ARIA aria-label, aria-labelledby ou title lui fournit un nom accessible."

- Ajout de la condition

> - Le champ de formulaire est imbriqué dans l’élément <label>.

### 11.2 Chaque étiquette visible et nom accessible associés à un champ de formulaire sont pertinents (hors cas particuliers)

- Modification du test 11.2.1 : reformulation de "balise label" en "étiquette visible"
- Modification du test 11.2.2 (issu du test 11.2.3 du RGAA 4) :
  - reformulation de "étiquette implémentée via l'attribut WAI-ARIA aria-label" en "nom accessible"
  - ajout d'une mention aux cas particuliers
- Modification du test 11.2.3 (issu du test 11.2.4 du RGAA 4) : reformulation complète

> 11.2.3 Le nom accessible de chaque champ contient-il au moins le contenu de l’étiquette visible ?

- Suppression des tests 11.2.2, 11.2.4 à 11.2.6 du RGAA 4

### 11.5 Chaque regroupement de champs de même nature a une légende

- Modification du test 11.5.1 (issu du test 11.6.1 du RGAA 4) : ajout de 2 conditions :

> le regoupement possède une étiquette accolée et un attribut WAI-ARIA aria-label qui reprend au moins l’intitulé de celle-ci

> le regroupement possède une étiquette accolée et un attribut WAI-ARIA aria-labelledby qui pointe celle-ci"

### 11.8 Chaque bouton a un intitulé visible et un nom accessible

Nouveau critère

### 11.9 L’intitulé visible et le nom accessible de chaque bouton sont pertinents (hors cas particuliers)

- Nouveau test 11.9.1

> 11.9.1 L'intitulé visible de chaque bouton est pertinent (hors cas particuliers) ?

- Simplification des tests 11.9.2 et 11.9.3 (issus des tests 11.9.1 et 11.9.2 du RGAA 4)
- Fusion avec les tests 1.6.4, 1.7.2 et 1.8.2 du RGAA 4
- Ajout d'un cas particulier

> Pour ce critère, il existe une gestion de cas particulier lorsque le texte fait partie du logo, d’une dénomination commerciale, d’un CAPTCHA, d’une image-test ou d’une image dont l’exactitude graphique serait considérée comme essentielle à la bonne transmission de l’information véhiculée par l’image.
> Dans ces situations, le critère est non applicable pour ces éléments.

### 11.10 Le caractère obligatoire ou facultatif de chaque champ de saisie est identifiable (hors cas particuliers)

- Modification du test 11.10.1 : chaque cas est explicité dans une condition différent

> 11.10.1 Les indications du caractère obligatoire ou facultatif de la saisie des champs vérifient-elles une de ces conditions (hors cas particuliers)
>
> - Pour tous les champs obligatoires une indication de champ obligatoire est visible et accessible aux technologies d’assistance et permet d’identifier nommément le champ concerné avant sa saisie.
> - Pour tous les champs facultatifs une indication de champ facultatif est visible et accessible aux technologies d’assistance et permet d’identifier nommément le champ concerné avant sa saisie.
> - Une indication générale du caractère facultatif ou obligatoire applicable à la totalité des champs, positionnée avant ceux-ci, est visible et accessible aux technologies d’assistance.

- Modification du test 11.10.2 :
  - ajout de la mention "accessible aux technologies d'assistance"
  - reformulation de "préalablement à la validation du formulaire" en "avant sa saisie"
  - ajout d'une condition concernant la légende associée.
- Modification du test 11.10.3 :
  - Ajout de la mention "accessible aux technologies d'assistance"
  - Ajout d'une condition

> - Le message d’erreur indiquant le caractère invalide de la saisie est situé dans le groupe de champs.

- Refonte de la note technique

### 11.11 Le type de donnée et/ou le format attendu est disponible pour chaque champ de formulaire, si nécessaire

- Ajout d'un test :

> 11.10.1 Chaque champ (ou groupe de champs) de formulaire qui attend un type de données et/ou un format spécifique respecte-t-il ces conditions ?
>
> - Le type de données et/ou de format est visible avant la saisie ;
> - Le type de données et/ou de format est disponible aux technologies d’assistance avant la saisie.

### 11.13 Chaque information précédemment saisie par la personne utilisatrice est préremplie ou sélectionnable (hors cas particuliers)

Nouveau critère

### 11.14 Les erreurs de saisie sont explicites

- Modification du test 11.14.1 (issue du test 11.10.6 du RGAA 4) : changement de "format obligatoire" en "format attendu"
- Modification du test 11.14.3 (issu du test 11.10.4 du RGAA 4) : suppression de la mention "obligatoire"
- Suppression des tests 11.10.1, 11.10.2, 11.10.5 et 11.10.7 du RGAA 4
- Suppression des notes techniques et cas particuliers

## 12. Navigation

Un nouveau critère, issu du WCAG 2.2, a été ajouté. Au-delà des reformulations sur les critères, quelques tests ont été modifiés.

### 12.1 Chaque ensemble de pages dispose d'au moins deux systèmes de navigation (hors cas particuliers)

- Modification de la note technique :
  - Ajout d'une condition "* Le changement fait suite à une modification initiée par l’utilisateur.
  - Ajout d'une condition "la page est la page d'accueil"
  - Suppression de la condition "site consituté d'un nombre très limité de pages"

### 12.2 Chaque système de navigation est toujours à la même place (hors cas particuliers)

- Fusion avec les critères 12.4 et 12.5

### 12.3 Chaque mécanisme d'aide est toujours à la même place (hors cas particuliers)

Nouveau critère

### 12.6 Les zones de regroupement de contenus présentes dans plusieurs documents (à l’exception des zones principales constituant la structure du document) peuvent être atteintes ou évitées, si nécessaire

- Modification du test 12.6.1 : revue du périmètre du test qui concernent maintenant les zones « à l’exception des zones principales »

>

- Ajout d'une note technique :

> Le contournement d’une zone de regroupement de contenus présentes dans plusieurs pages est nécessaire lorsqu’elle est constituée de plusieurs liens ou fonctionnalités, qui imposent aux utilisateurs qui naviguent au clavier de les traverser pour accéder au contenu qui suit.
> Si les seules zones à contourner sont celles identifiées au critère 9.2 et qu’il est évalué conforme, alors le critère 12.6 est conforme.

### 12.10 Les composants (bouton, lien, étiquette, image) ayant la même fonction dans une même page ou dans un ensemble de pages sont cohérents

- Modification des tests 12.10.1 et 12.10.2 (issu des tests 11.3.1 et 11.3.2 du RGAA 4) : modification du terme "étiquette" par "composant (bouton, lien, étiquette, image)"

## 13. Consultation

Six critères, issus de la norme EN 301 549 ont été ajoutés. Par ailleurs, certains tests ont été actualisés.

### 13.4 Chaque document bureautique et sa version accessible offrent la même information (hors cas particuliers)

- Modification du test 13.4.1 : reformulation de "document bureautique ayant une version accessible" en "version compatible avec l'accessibilité"
- Ajout d'un cas particulier :

> Il existe une gestion de cas particulier lorsque le document fait partie de ceux pour lesquels les exemptions du décret n° 2019-768 du 24 juillet 2019 s'appliquent.
> Dans ces situations, le critère est non applicable.
> Dans le cas des versions simplifiées (langage simple, FALC…) l’identité des informations est à évaluer au regard de l’objectif de simplification visé.

### 13.5 Pour chaque fonctionnalité de conversion d’un document, les informations relatives à l’accessibilité disponibles dans le document source sont conservées dans le document de destination

Nouveau critère

### 13.6 Chaque contenu cryptique (art ASCII, émoticone, syntaxe cryptique) a une alternative

- Modification du test 13.6.1 (issu du test 13.5.1 du RGAA 4) :
  - introduction du terme "contenu cryptique" dans le glossaire
  - modification des conditions
- Ajout du test 13.6.2

> 13.6.2 Chaque contenu cryptique décoratif est-il correctement ignoré par les technologies d’assistance au moyen d’un attribut WAI-ARIA aria-hidden="true" ?

- Ajout d'une note technique

> Un contenu cryptique masqué aux technologies d'assistance rend le critère non applicable

### 13.7 Chaque alternative de contenu cryptique (art ASCII, émoticône, syntaxe cryptique) est pertinente

- Modification du test 13.7.1 (issu du test 13.5.1 du RGAA 4) :
  - introduction du terme "contenu cryptique" dans le glossaire
  - modification des conditions :

> - La **signification** donnée dans **l**e contexte adjacent est pertinente.
> - **La signification mise à disposition par une méthode compatible avec l’accessibilité est pertinente.**

### 13.8 Les changements brusques de luminosité ou les effets de flash sont correctement utilisés

- Modification du test 13.8.1 :
  - Introduction du concept de "effet de flash" dans le glossaire
  - Changement du seuil de fréquence

### 13.9 Chaque contenu en mouvement ou clignotant est contrôlable par la personne utilisatrice

- Modification du test 13.9.1 (issu du test 13.8.2 du RGAA 4) : reformulation du terme "clignotement" par "mouvement"

### 13.12 Chaque fonctionnalité activable par la réalisation d’actions simultanées est aussi activable sans action simultanée (hors cas particuliers)

Nouveau critère

### 13.13 Les fonctionnalités de mouvement de glissement peuvent être réalisées par une action simple (hors cas particuliers)

Nouveau critère

### 13.14 Les actions déclenchées au moyen d’un dispositif de pointage à contact unique peuvent faire l’objet d’une annulation (hors cas particuliers)

- Modification de la note technique : ajout d'une mention sur les points de contact unique

> Le point de contact est unique par opposition à contact multipoint mais cela n’implique pas qu’il soit fixe sur l’écran.

### 13.16 Pour chaque application qui intègre une fonctionnalité de répétition des touches, la répétition est ajustable (hors cas particuliers)

Nouveau critère

### 13.17 Pour chaque composant de verrouillage des touches d'un clavier virtuel ou d'un composant à bascule, son état est restitué d’une part de manière visuelle et d’autre part de manière haptique ou sonore

Nouveau critère

### 13.18 Un mode de l'interface conserve les préférences de la personne utilisatrice (hors cas particulier)

Nouveau critère

## 14. Documentation et fonctionnalités d'accessibilité

- Nouveau critère : 14.1 Les informations décrivant le service incluent les fonctionnalités d’accessibilité disponibles, leur exploitation, le service support et la compatibilité avec les technologies d'assistance
- Nouveau critère : 14.2 Le mécanisme d'activation de chaque fonctionnalité d'accessibilité nécessaire pour répondre à un besoin spécifique est adapté à ce besoin (hors cas particuliers)

## 15. Outils d'édition

- Nouveau critère : 15.1 Chaque outil d’édition permet de définir les informations d’accessibilité nécessaires pour créer un contenu conforme aux règles d’accessibilité numérique
- Nouveau critère : 15.2 Chaque outil d’édition permet et facilite la production de contenus conformes aux règles d’accessibilité numérique
- Nouveau critère : 15.3 Chaque fonctionnalité de transformation (structure, encodage...) d'un outil d'édition doit préserver l'accessibilité (hors cas particuliers)
- Nouveau critère : 15.4 L’outil d’édition fournit des suggestions de correction pour chaque erreur relevée par ses fonctionnalités de tests d'accessibilité
- Nouveau critère : 15.5 Pour chaque ensemble de modèles au moins un modèle clairement identifiable comme tel permet de répondre aux règles d’accessibilité numérique

## 16. Authentification et CAPTCHA

### 16.1 Le nom accessible de chaque test CAPTCHA permet d’identifier sa nature et sa fonction et identifie ses alternatives

- Modification des tests 16.1.1 et 16.1.2 (issus des tests 1.4.1 et 1.4.2 du RGAA 4) : simplification des tests au profit du terme "nom accessible"

### 16.2 Chaque CAPTCHA propose une solution alternative pour différents types de perception sensorielle afin d’accommoder différents types de limitations fonctionnelles

- Ajout d'un test : 16.2.1 Pour chaque CAPTCHA visuel ou audio, existe-t-il au moins un CAPTCHA textuel simple ?

### 16.3 Aucune étape d’un processus d’authentification ne requiert de test cognitif

Nouveau critère

### 16.4 Chaque fonctionnalité d’identification ou de contrôle qui repose sur l’utilisation de caractéristiques biologiques de la personne utilisatrice dispose d’une méthode alternative

Nouveau critère

## 17. Communication en temps réel

- Nouveau critère : 17.1 Chaque fonctionnalité permettant de communiquer oralement en direct est évaluée en utilisant le chapitre 6 de la norme EN301549 pour les communications bidirectionnelles en temps réel
