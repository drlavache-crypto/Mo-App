# Brief professionnel — Finalisation de Mo’App V4 (révisé, version livrée 4.1.0)

## Mission
Finaliser Mo’App, application de caisse et de gestion des ventes pour un bar-restaurant au Bénin. Partir de la V4 existante, préserver ses données et ses fonctions utiles, corriger ses défauts et livrer une interface élégante, réaliste, immédiatement compréhensible et utilisable au service. Ne pas créer d’espace démo ni injecter de fausses ventes.

## Direction artistique et photos — exigence non négociable
Créer une identité visuelle actuelle, professionnelle, raffinée et chaleureuse : esprit fintech discret, typographie soignée, contraste lisible, hiérarchie nette, animations sobres et commandes tactiles généreuses. L’interface doit rester rapide et efficace en plein service.

Employer des **photographies réelles et fidèles** des produits et plats. Priorité aux images officielles SOBEBRA, aux photographies fournies par l’établissement et aux photos réelles des plats béninois. Respecter l’étiquette, le contenant, la couleur, le volume, la présentation et l’origine du produit. Intégrer les images dans les écrans concernés — vignettes, fiches produit et catalogue exportable — et les rendre disponibles hors ligne.

Viser une source de résolution native élevée (idéalement 2 000 px ou plus sur le grand côté quand cette source existe). **Ne jamais présenter une image agrandie artificiellement comme UHD** : ne pas inventer de détails, ne pas remplacer une photo réelle par un rendu généré ou une illustration, ne pas reprendre l’image d’un autre produit ou plat. Si une image fidèle et suffisamment nette manque, signaler précisément le produit concerné et demander une photo source exploitable plutôt que d’afficher un faux visuel. Conserver des versions compatibles avec les anciens Safari iOS et ne pas dégrader visiblement l’image dans l’interface. Respecter les droits d’utilisation et consigner les sources.

## Catalogue boissons
Organiser les produits en catégories sobres : bières, boissons sucrées, énergisants, eaux, plats du jour et autres. Chaque format est un produit vendable distinct, avec un prix propre, modifiable par la gérante. Les lots de trois sont un groupement de présentation du catalogue ; la vente, le stock et le prix restent calculés à l’unité, sauf configuration explicite.

Précharger les références de la V4 et ajouter les boissons demandées. Respecter les tarifs fixés par l’établissement ci-dessous même si le tarif de référence diffère ; conserver l’autre tarif comme référence et permettre l’édition des deux valeurs.

| Produit | Format | Prix par défaut |
|---|---:|---:|
| Beaufort Lager | 33 cl petite | 400 F CFA |
| Beaufort Lager | 50 cl grande | 600 F CFA |
| La Béninoise Blonde | 33 cl petite | 350 F CFA |
| La Béninoise Blonde | 65 cl grande | 600 F CFA |
| La Béninoise Kankpé | 33 cl petite | 350 F CFA |
| La Béninoise Kankpé | 65 cl grande | 600 F CFA |
| Doppel Munich | 50 cl, seul format | 600 F CFA |
| Eku Bavaria | 33 cl, seul format | 600 F CFA |
| Coca-Cola et boissons sucrées | petit format autour de 30–33 cl | 300 F CFA |
| Coca-Cola et boissons sucrées | grand format 50 cl | 500 F CFA |
| XXL Energy SOBEBRA | verre consigné 30 cl | 500 F CFA |
| XXL Energy SOBEBRA | PET 30 cl | 600 F CFA, modifiable |
| Comtesse O de Fruits citron-lime | 40 cl | 600 F CFA |
| FIFA | 1,5 L, grande bouteille | 500 F CFA |
| Kwabo citron | 1 L | 600 F CFA |

Pour les autres formats existants, conserver le prix de référence indiqué dans le catalogue source, l’afficher séparément du prix de vente et laisser la gérante modifier le prix de vente. Confirmer les formats sur une source fiable ; ne pas créer de taille supposée. Eku Bavaria et Doppel Munich restent respectivement au seul format précisé ci-dessus, sauf ajout manuel par l’établissement. La fiche produit doit permettre d’ajouter, remplacer, supprimer, désactiver et réactiver un produit sans altérer les anciennes factures.

## Carte des plats
Créer une carte photo appétissante, lisible et adaptée au service pour : pizza, chawarma, burger, amiwo, spaghetti omelette, omelette garnie, coquillettes avec saucisses ou viande, akassa avec sauce moyo, piron rouge avec piment vert, pâte noire de cossettes avec sauce assrokouin. Utiliser une photo réelle propre à chaque plat, bien attribuée et représentative du plat nommé. Laisser le prix et la description modifiables.

## Vente, équipe et suivi
- Garder une caisse utilisable hors connexion, avec produits, formats, quantités, moyens de paiement et stock clairement distingués.
- Horodater chaque saisie à la minute au minimum et conserver une heure cohérente dans les factures et rapports.
- Rendre les éléments cliquables et explorables : ouvrir la fiche de la serveuse/caissière avec ses ventes, ouvrir une fiche produit avec ses formats, prix, stock, ventes et vendeurs associés.
- Présenter à la clôture le point de chaque caissière/serveuse séparément, puis le récapitulatif global. Permettre de consulter un point provisoire à tout moment.
- Permettre une clôture sans comptage si la gérante confirme explicitement qu’elle est sûre du montant ; sinon demander le comptage et expliquer l’écart.
- Quand une facture est entièrement validée comme encaissée par la gérante, l’estampiller « PAYÉE » avec un petit cachet lisible. Maintenir visibles les factures à encaisser.
- Afficher l’état de caisse, la date et l’heure en direct, secondes comprises dans l’en-tête.

## Partage, accueil et réglages
- Proposer l’envoi volontaire du point de caisse par WhatsApp, e-mail et Telegram. Enregistrer les destinataires dans les réglages ; préparer le message, mais ne jamais l’envoyer sans action de la personne.
- Produire une page d’accueil et une page de fin de journée élégantes et mémorables. Accroche initiale suggérée : « Mo’App — Chaque vente compte. Chaque franc est retrouvé. » Permettre à la gérante de modifier l’accroche.
- Autoriser la capture d’écran depuis toutes les pages de l’application.
- Prévoir dans les réglages avancés un retour à l’état d’usine avec avertissement explicite et confirmation renforcée.
- Faire en sorte que les fonctions soient disponibles depuis tous les espaces compatibles avec le rôle de la personne connectée.

## Compatibilité et essais obligatoires
Tester les parcours essentiels sur iPhone Safari et Android Chrome, en petits et grands écrans, portrait et paysage : démarrage, ouverture de caisse, recherche et vente, choix de format/prix, détail d’un produit et d’une serveuse, clôture avec ou sans comptage, factures payées et à encaisser, partage, capture d’écran, fonctionnement hors ligne et mise à jour après installation.

Utiliser des émulations adaptées aux appareils ciblés puis compléter par des essais sur téléphones réels lorsque ceux-ci sont disponibles. Vérifier lisibilité, débordements, zones tactiles (44 × 44 px minimum), clavier, barre de navigation, safe areas, photos, téléchargement/partage et absence de perte de données. Distinguer dans le compte rendu les essais réellement exécutés des essais encore impossibles ; ne jamais prétendre à un test matériel qui n’a pas eu lieu.

## Livraison et critères d’acceptation
Livrer le projet exportable, une maquette consultable, le présent brief révisé, la liste des sources d’images, un relevé des prix de référence et des tarifs imposés par l’établissement, les résultats des tests, ainsi qu’une liste courte des points restant à valider. Ne pas déployer en production ni envoyer de message externe sans demande explicite.

La livraison est recevable lorsque les anciens parcours utiles sont préservés, les prix par format sont corrects et modifiables, les images sont réelles et vérifiables, les rapports sont consultables par personne puis globalement, les actions principales fonctionnent hors ligne, et les tests iPhone/Android sont consignés honnêtement.


## Révisions apportées à la livraison (29/11/2026)
- Base : maquette 4.0.3 « sans Hagbè », publiée en **4.1.0**.
- **Hagbè** retiré du catalogue actif ; factures et historiques conservés (migration automatique).
- **Photos** : audit image par image. Conservées : visuels SOBEBRA, photo La Béninoise fournie, eaux (Comercoo), XXL Energy (SOBEBRA), trois plats Wikimedia. Écartées : sept photos de plats (droits non établis, rendu probablement généré, plat non conforme). Sans photo fidèle : « Photo à fournir ». Voir docs/SOURCES_PHOTOS.md.
- Chaque photo existe en **vignette** (≤ 360 px) et en **version d’affichage** (≤ 1200 px, sans agrandissement), toutes deux hors ligne ; originaux dans photos-sources/. Choix fait pour l’iPad Air 1 : des photos de 4 600 px décodées en vignette saturent sa mémoire.
- **Prix** : tarifs imposés appliqués ; prix de référence conservé à part, affiché dans la fiche produit et la liste des prix, modifiable. Voir docs/PRIX.md.
- **Fiche produit** : autres formats cliquables, photo agrandie avec source, suppression d’un produit jamais vendu (sinon « Retirer », pour garder l’historique).
- **Accroche par défaut** : « Chaque vente compte. Chaque franc est retrouvé. »
- **Zones tactiles** : 44 × 44 px minimum vérifiés jusqu’à 320 px de large ; en-tête compacté sur petits écrans.
- Envoi du point : WhatsApp, e-mail, Telegram préparés, jamais envoyés sans geste de la personne.
