---
title: "Intitulé (ou nom accessible) de lien"
---

« Nom accessible » restitué par les technologies d’assistance.

Dans le cas d’un lien HTML, le « nom accessible » est obtenu selon l’ordre de priorité suivant :

- passage de texte associé par l’attribut WAI-ARIA aria-labelledby ;
- sinon, contenu de l’attribut WAI-ARIA aria-label ;
- sinon, contenu du lien.

Note : Un intitulé de lien sera considéré comme non explicite dans le cas où le « nom accessible » ne reprend pas l’[intitulé visible](#intitule-visible) du lien.
