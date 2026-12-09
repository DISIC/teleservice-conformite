---
title: "Seuils de flash ordinaire et de flash rouge"
---

Un flash ou une séquence d’images changeant rapidement est en dessous du seuil de flash (c’est-à-dire que le contenu est conforme) si l’une des conditions suivantes est satisfaite :

1. il n’y a pas plus de trois flashs génériques et pas plus de trois flashs rouges par seconde ; ou
2. la surface d’affichage combinée des flashs simultanés ne représente pas plus de 0,006 stéradian dans chaque champ visuel de 10 degrés sur l’écran (soit 25% de chaque champ visuel de 10 degrés sur l’écran) à une distance habituelle de visualisation \
   où : \
   • un flash générique est défini comme une alternance de luminance relative de 10% ou plus par rapport à la luminance relative maximum (1.0), où la luminance relative de l’image la plus sombre est en dessous de 0,80 et où « une alternance » est définie comme étant une augmentation suivie d’une diminution ou une diminution suivie d’une augmentation, et \
   • un flash rouge est défini comme toute alternance de transition impliquant un rouge saturé. \
   Exception : Le flash qui suit un modèle précis et équilibré comme du bruit blanc ou un modèle de damier alterné avec des « carrés » dont les côtés font moins de 0,1 degré (du champ visuel à une distance habituelle de visualisation) ne dépasse pas le seuil de flash. \
   Note 1 :\
   Pour les logiciels ou le contenu Web, un rectangle de 341 x 256 pixels n’importe où sur la surface d’affichage de l’écran, quand la résolution est à 1024 x 768 pixels, fournit une bonne estimation de ce que représente 10 degrés du champ visuel sur l’écran pour un écran et une distance habituelle de visualisation. Par exemple des écrans de 38 à 43 centimètres (15 à 17 pouces) à une distance de 55 à 65 centimètres (22-26 pouces). Cette résolution de 75 à 85 ppp est connue pour être plus basse, et donc plus conservatrice que la résolution nominale du pixel CSS de 96 ppp dans les spécifications CSS. Un affichage à une résolution supérieure du même contenu produirait des images plus petites et plus sûres, c’est pourquoi des résolutions inférieures sont utilisées pour définir le seuil. \
   Note 2 :\
   Une transition est le changement, dans un temps donné, de luminance relative (ou de luminance relative ou de couleur pour le flash rouge) entre les pics et les creux adjacents dans un ensemble de mesures de luminance relative (ou de luminance relative ou de couleur pour le flash rouge). Un flash est constitué de deux transitions opposées. \
   Note 3 :\
   La nouvelle définition utilisée dans le domaine pour « deux transitions opposées de rouge saturé » (provenant des WCAG 2.2) est : une paire de transitions opposées où une transition depuis ou vers un état avec une valeur R/(R + G + B) qui est supérieure ou égale à 0,8, et la différence entre les états est de plus de 0,2 (sans unité) sur le diagramme de chromaticité CIE 1976 UCS. [ISO_9241-391] \
   Note 4 :\
   Des outils sont disponibles pour effectuer l’analyse depuis des captures vidéos. Cependant, aucun outil n’est nécessaire pour évaluer cette condition si le flash est inférieur ou égal à 3 flashs par seconde. Le contenu est automatiquement conforme (voir #1 et #2 ci-dessus).
