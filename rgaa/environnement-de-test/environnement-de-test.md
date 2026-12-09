# Environnement de test

Quelques critères RGAA, notamment ceux de la thématique "scripts et éléments interactifs", incluent des tests de restitution à effectuer sur des technologies d’assistance associées à des navigateurs et des systèmes d’exploitation.

Les tests effectués selon ces combinaisons (technologie d’assistance, système d’exploitation, navigateur) permettent de déclarer qu’un dispositif HTML / WAI-ARIA est « compatible avec l’accessibilité » tel que défini par WCAG.

Les combinaisons ont été établies à partir de la liste des technologies d’assistance dont l’usage est suffisamment répandu, ou dans certains cas lorsqu’elle est fournie de manière native et constitue le moyen privilégié d’accès à l’information et aux fonctionnalités.

Pour chacun des systèmes mobiles, il est demandé de tester sur la dernière version disponible du système.

Les versions des logiciels, dont les technologies d'assistance, sont les dernières ou avant-dernières versions disponibles sur le système d’exploitation retenu, à l’exception des environnements maîtrisés.

Le système Android a ceci de particulier qu’il peut recevoir des couches applicatives supplémentaires selon le constructeur qui exploite le système. Par exemple, un système Android sur un téléphone de marque X sera différent d’un système Android présent sur un téléphone de marque Y. Néanmoins, il semble que les paramètres d’accessibilité et la présence du lecteur d’écran n’en soient pas impactés. Ainsi il n’est pas requis de réaliser les tests pour le système Android sur un modèle particulier de terminal.

## Environnement de test pour un site Web

### Environnement de test Ordinateur (desktop)

Les systèmes d’exploitation retenus sont Windows et macOS et les navigateurs Firefox, Chrome, Edge et Safari. Il appartient à la personne qui audite le contenu de définir, en concertation avec les responsables du site, de l’application ou du document audités, les versions de système d’exploitation et de navigateur en adéquation avec le contexte d’usage du contenu. Les versions des technologies d’assistance à utiliser seront soit la dernière disponible sur le système d’exploitation retenu soit la version précédente.

Lorsque le site ou l’application est destinée à un public dont l’équipement est maîtrisé, les tests devront se faire sur un environnement de test adapté au contexte de l’environnement maîtrisé.

Pour qu’un dispositif HTML / WAI-ARIA ou son alternative soit considéré comme compatible avec l’accessibilité, il faut qu’il soit pleinement fonctionnel, en termes de restitution et de fonctionnalités, sur les configurations ci-dessous :

| Technologie d’assistance     | Navigateur                  |
| ---------------------------- | --------------------------- |
| NVDA (dernière version)      | Firefox ou Chrome ou Edge   |
| VoiceOver (dernière version) | Safari ou Firefox ou Chrome |

[Firefox pour iOS (en anglais)](https://en.wikipedia.org/wiki/Firefox#Firefox_for_iOS:~:text=Desktop%2Flaptop%20browser%20statistics)

[Parts de marché des navigateurs en France (en anglais)](https://gs.statcounter.com/browser-market-share/all/france)

[Parts de marché des navigateurs en Europe (en angalis)](https://gs.statcounter.com/browser-market-share/all/europe)

### Environnement de test Terminal mobile

Les systèmes d’exploitation retenus sont Android et iOS et les navigateurs Chrome et Safari. Il appartient à la personne qui audite le site ou l’application de définir, en concertation avec les responsables du site, de l’application ou du document audité, les versions de système d’exploitation et de navigateur en adéquation avec le contexte d’usage du site, de l’application ou du document.

Les versions des technologies d’assistance à utiliser seront soit la dernière disponible sur le système d’exploitation retenu, soit la version précédente.

Pour tester un site web ou une application sur un terminal mobile, l’environnement de test devra comporter une des deux combinaisons complémentaires suivantes :

#### Environnement de test Terminal mobile - Combinaison 1

| Système d’exploitation | Technologie d’assistance    | Navigateur                            |
| ---------------------- | --------------------------- | ------------------------------------- |
| Android natif          | TalkBack (dernière version) | Chrome Android ou Firefox for Android |

#### Environnement de test Terminal mobile - Combinaison 2

| Système d’exploitation | Technologie d’assistance     | Navigateur  |
| ---------------------- | ---------------------------- | ----------- |
| iOS                    | VoiceOver (dernière version) | Indifférent |

À noter que dans le cas d’un site web mobile grand public, il est fortement conseillé de tester dans les deux environnements.

### Autres environnements

Enfin, en fonction du contexte du site, de l’application ou du document bureautique audités, d’autres technologies d’assistance complémentaires peuvent être utiles telles que :

- ZoomText sur Windows ou macOS ;
- Système de commande vocale du système d’exploitation (Siri, Accès vocal (Windows Speech Recognition), Cortana…) ou application dédiée (Dragon Naturally Speaking sur Windows ou macOS).
- Le mode contraste élevé de Windows ou équivalent.

## Environnement de test pour une application Mobile native

Dans le cas d'une application mobile native, l'environnement de test devra comporter ces 2 combinaisons, sauf si l’application n’existe pas sur l’un des systèmes d’exploitation :

### Environnement de test Terminal mobile - iOs

| Système d’exploitation | Technologie d’assistance |
| ---------------------- | ------------------------ |
| iOS                    | VoiceOver                |

### Environnement de test Terminal mobile - Android

| Système d’exploitation | Technologie d’assistance    |
| ---------------------- | --------------------------- |
| Android natif          | TalkBack (dernière version) |

## Environnement de test – Bureautique

### Environnement de test - Formats DOC, DOCX ou ODT

Les documents de traitement de textes (DOC, DOCX, et ODT) doivent être testés avec l'une de ces combinaisons d'outils :

|                   | Logiciel d'édition                    | Logiciel de visualisation | Outil de contraste                  | Outil d'assistance        |
| ----------------- | ------------------------------------- | ------------------------- | ----------------------------------- | ------------------------- |
| **Combinaison 1** | Microsoft Word ou Libre Office Writer |                           | Colour Contrast Analyser (CCA), ... |                           |
| **Combinaison 2** |                                       | LibreOffice viewer, ...   | Colour Contrast Analyser (CCA), ... | NVDA ou VoiceOver ou ORCA |

### Environnement de test - Format PDF

Les documents PDF doivent être testés avec l'une de ces combinaisons d'outils :

|                   | Outil d'analyse                                     | Outil de contraste              | Lecteur PDF                             | Outil d’assistance        |
| ----------------- | --------------------------------------------------- | ------------------------------- | --------------------------------------- | ------------------------- |
| **Combinaison 1** | PDF Accessibility Checker (PAC) ou RUPS ou VeraPDF… | Colour Contrast Analyser (CCA)… | Acrobat Reader ou Foxit ou Sumatra PDF… |                           |
| **Combinaison 2** |                                                     | Colour Contrast Analyser (CCA)… | Acrobat Reader ou Foxit ou Sumatra PDF… | NVDA ou VoiceOver ou ORCA |
| **Combinaison 3** | Acrobat Pro                                         | Colour Contrast Analyser (CCA)… |                                         |                           |

## Environnement maîtrisé

Lorsque le site web, l’application ou le document bureautique est destiné à être diffusé et utilisé dans un environnement maîtrisé, l’environnement de test (base de référence) doit être constitué des configurations effectivement utilisées dans l’environnement maîtrisé : technologie d’assistance (Jaws, Dragon...), système d’exploitation (iOS, Linux…), navigateur, logiciel…

**Cet environnement de test devient la base de référence.**
