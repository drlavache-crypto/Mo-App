# Mo’App 4.1.1 — Résultats des tests (29/11/2026)

## Ce qui a réellement été testé
- **Moteur** : Chromium 153 (Playwright), sur le poste de travail cloud. **Pas de WebKit/Safari** : le moteur WebKit de Playwright n’a pas pu être téléchargé (accès réseau refusé).
- **Appareils émulés** (taille d’écran, densité, agent utilisateur, écran tactile) : iPhone SE 1re gén. 320×568, iPhone 13 portrait et paysage, Android Pixel 7 portrait et paysage, Android Galaxy S9+ 320×658, iPad 7e gén. portrait et paysage.
- **Aucun téléphone ni tablette réels** n’étaient connectés : **aucun essai matériel n’a eu lieu**. L’essai sur l’iPad Air 1 (iOS 12.5.8) et sur un téléphone Android réel reste à faire.

## Suites exécutées
| Suite | Contenu | Résultat |
|---|---|---|
| tests/test_memoire.js | mémoire, saturation, reprise, hors ligne | 24 / 24 |
| tests/test_v4.js | catalogue, formats, factures, gérante, horloge, capture, clôtures, usine | 69 / 69 |
| tests/test_final.js | prix du brief, photos, Hagbè, plats, 8 appareils émulés, mise à jour 4.0.1 → 4.1.1 | 193 / 193 |

Contrôles statiques : script de l’appli et service worker analysés en ES5 strict (compatibilité Safari 12) sans erreur.

## Détail de test_final.js
```
Navigateur : Chromium (Playwright) — émulation
OK    prix par défaut conformes au brief (29 formats contrôlés)
OK    prix de référence SOBEBRA conservé à part pour chaque format SOBEBRA
OK    Beaufort 33 cl : vente 400 F, référence 500 F conservée
OK    Hagbè absent du catalogue actif
OK    Eku (33 cl) et Doppel (50 cl) : un seul format
OK    catégories : Bières, Sodas, Énergisants, Eaux, Plats du jour, Autres
OK    29 photos : version d'affichage et vignette chargées
OK    chaque photo publiée a son original dans photos-sources/
OK    tailles : vignettes ≤ 360 px, affichage ≤ 1200 px (réductions seulement)
OK    seul le Coca-Cola reste sans photo (« Photo à fournir ») : Coca-Cola 33 cl, Coca-Cola 50 cl
OK    plat « pâte noire sauce assrokouin » retiré de la carte
OK    les 9 plats ont leur photo, chargée en vignette et en grand
OK    appareil déjà en 4.1.0 : photos des 9 plats remises automatiquement
OK    écran Vendre : 29 photos affichées, aucune en échec
OK    écran Vendre : Coca-Cola signalé « Photo à fournir » (1 tuile), aucune illustration de remplacement
OK    fiche produit : prix de vente 400 F et référence 500 F affichés séparément
OK    fiche produit : autres formats de la gamme cliquables
OK    photo agrandie (350 px natifs) avec sa source
OK    modification : champ « Prix de référence » prérempli (500)
OK    prix de vente et prix de référence modifiables tous les deux
OK    produit jamais vendu : bouton « Supprimer » proposé
OK    suppression effective
OK    aucune erreur JavaScript (catalogue)
OK    Hagbè désactivé, absent de l'écran de vente
OK    ancienne facture Hagbè conservée, chaîne des factures intacte
OK    fiche Hagbè consultable avec son historique de ventes (2 × 400 F)
OK    [iPhone SE (1re gén.) portrait] aucun débordement horizontal
OK    [iPhone SE (1re gén.) portrait] heure en direct visible (secondes)
OK    [iPhone SE (1re gén.) portrait] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [iPhone SE (1re gén.) portrait] 0 photos visibles chargées
OK    [iPhone SE (1re gén.) portrait] recherche « béninoise » : gamme trouvée
OK    [iPhone SE (1re gén.) portrait] panier : La Béninoise 65 cl à 600 F
OK    [iPhone SE (1re gén.) portrait] facture confiée : « À encaisser »
OK    [iPhone SE (1re gén.) portrait] facture horodatée à l'instant de la saisie
OK    [iPhone SE (1re gén.) portrait] factures à encaisser visibles
OK    [iPhone SE (1re gén.) portrait] facture encaissée : cachet « PAYÉE »
OK    [iPhone SE (1re gén.) portrait] fiche serveuse : ses ventes
OK    [iPhone SE (1re gén.) portrait] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [iPhone SE (1re gén.) portrait] capture d'écran produite (iOS ancien : image à enregistrer par appui long)
OK    [iPhone SE (1re gén.) portrait] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [iPhone SE (1re gén.) portrait] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [iPhone SE (1re gén.) portrait] clôture étape 1 : point par personne
OK    [iPhone SE (1re gén.) portrait] clôture avec comptage : écart de 200 F affiché
OK    [iPhone SE (1re gén.) portrait] écart : explication obligatoire avant clôture
OK    [iPhone SE (1re gén.) portrait] journée clôturée, récapitulatif global généré
OK    [iPhone SE (1re gén.) portrait] hors ligne : appli, données et photos disponibles
OK    [iPhone SE (1re gén.) portrait] aucune erreur JavaScript
OK    [iPhone 13 portrait] aucun débordement horizontal
OK    [iPhone 13 portrait] heure en direct visible (secondes)
OK    [iPhone 13 portrait] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [iPhone 13 portrait] 3 photos visibles chargées
OK    [iPhone 13 portrait] recherche « béninoise » : gamme trouvée
OK    [iPhone 13 portrait] panier : La Béninoise 65 cl à 600 F
OK    [iPhone 13 portrait] facture confiée : « À encaisser »
OK    [iPhone 13 portrait] facture horodatée à l'instant de la saisie
OK    [iPhone 13 portrait] factures à encaisser visibles
OK    [iPhone 13 portrait] facture encaissée : cachet « PAYÉE »
OK    [iPhone 13 portrait] fiche serveuse : ses ventes
OK    [iPhone 13 portrait] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [iPhone 13 portrait] capture d'écran produite (MoApp_capture_29-11-2026_16h59m57.png)
OK    [iPhone 13 portrait] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [iPhone 13 portrait] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [iPhone 13 portrait] clôture étape 1 : point par personne
OK    [iPhone 13 portrait] clôture sans comptage confirmée
OK    [iPhone 13 portrait] journée clôturée, récapitulatif global généré
OK    [iPhone 13 portrait] hors ligne : appli, données et photos disponibles
OK    [iPhone 13 portrait] aucune erreur JavaScript
OK    [iPhone 13 paysage] aucun débordement horizontal
OK    [iPhone 13 paysage] heure en direct visible (secondes)
OK    [iPhone 13 paysage] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [iPhone 13 paysage] 0 photos visibles chargées
OK    [iPhone 13 paysage] recherche « béninoise » : gamme trouvée
OK    [iPhone 13 paysage] panier : La Béninoise 65 cl à 600 F
OK    [iPhone 13 paysage] facture confiée : « À encaisser »
OK    [iPhone 13 paysage] facture horodatée à l'instant de la saisie
OK    [iPhone 13 paysage] factures à encaisser visibles
OK    [iPhone 13 paysage] facture encaissée : cachet « PAYÉE »
OK    [iPhone 13 paysage] fiche serveuse : ses ventes
OK    [iPhone 13 paysage] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [iPhone 13 paysage] capture d'écran produite (MoApp_capture_29-11-2026_17h00m07.png)
OK    [iPhone 13 paysage] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [iPhone 13 paysage] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [iPhone 13 paysage] clôture étape 1 : point par personne
OK    [iPhone 13 paysage] clôture avec comptage : écart de 200 F affiché
OK    [iPhone 13 paysage] écart : explication obligatoire avant clôture
OK    [iPhone 13 paysage] journée clôturée, récapitulatif global généré
OK    [iPhone 13 paysage] hors ligne : appli, données et photos disponibles
OK    [iPhone 13 paysage] aucune erreur JavaScript
OK    [Android Pixel 7 portrait] aucun débordement horizontal
OK    [Android Pixel 7 portrait] heure en direct visible (secondes)
OK    [Android Pixel 7 portrait] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [Android Pixel 7 portrait] 6 photos visibles chargées
OK    [Android Pixel 7 portrait] recherche « béninoise » : gamme trouvée
OK    [Android Pixel 7 portrait] panier : La Béninoise 65 cl à 600 F
OK    [Android Pixel 7 portrait] facture confiée : « À encaisser »
OK    [Android Pixel 7 portrait] facture horodatée à l'instant de la saisie
OK    [Android Pixel 7 portrait] factures à encaisser visibles
OK    [Android Pixel 7 portrait] facture encaissée : cachet « PAYÉE »
OK    [Android Pixel 7 portrait] fiche serveuse : ses ventes
OK    [Android Pixel 7 portrait] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [Android Pixel 7 portrait] capture d'écran produite (MoApp_capture_29-11-2026_17h00m21.png)
OK    [Android Pixel 7 portrait] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [Android Pixel 7 portrait] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [Android Pixel 7 portrait] clôture étape 1 : point par personne
OK    [Android Pixel 7 portrait] clôture sans comptage confirmée
OK    [Android Pixel 7 portrait] journée clôturée, récapitulatif global généré
OK    [Android Pixel 7 portrait] hors ligne : appli, données et photos disponibles
OK    [Android Pixel 7 portrait] aucune erreur JavaScript
OK    [Android Pixel 7 paysage] aucun débordement horizontal
OK    [Android Pixel 7 paysage] heure en direct visible (secondes)
OK    [Android Pixel 7 paysage] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [Android Pixel 7 paysage] 0 photos visibles chargées
OK    [Android Pixel 7 paysage] recherche « béninoise » : gamme trouvée
OK    [Android Pixel 7 paysage] panier : La Béninoise 65 cl à 600 F
OK    [Android Pixel 7 paysage] facture confiée : « À encaisser »
OK    [Android Pixel 7 paysage] facture horodatée à l'instant de la saisie
OK    [Android Pixel 7 paysage] factures à encaisser visibles
OK    [Android Pixel 7 paysage] facture encaissée : cachet « PAYÉE »
OK    [Android Pixel 7 paysage] fiche serveuse : ses ventes
OK    [Android Pixel 7 paysage] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [Android Pixel 7 paysage] capture d'écran produite (MoApp_capture_29-11-2026_17h00m31.png)
OK    [Android Pixel 7 paysage] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [Android Pixel 7 paysage] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [Android Pixel 7 paysage] clôture étape 1 : point par personne
OK    [Android Pixel 7 paysage] clôture avec comptage : écart de 200 F affiché
OK    [Android Pixel 7 paysage] écart : explication obligatoire avant clôture
OK    [Android Pixel 7 paysage] journée clôturée, récapitulatif global généré
OK    [Android Pixel 7 paysage] hors ligne : appli, données et photos disponibles
OK    [Android Pixel 7 paysage] aucune erreur JavaScript
OK    [Android Galaxy S9+ portrait] aucun débordement horizontal
OK    [Android Galaxy S9+ portrait] heure en direct visible (secondes)
OK    [Android Galaxy S9+ portrait] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [Android Galaxy S9+ portrait] 3 photos visibles chargées
OK    [Android Galaxy S9+ portrait] recherche « béninoise » : gamme trouvée
OK    [Android Galaxy S9+ portrait] panier : La Béninoise 65 cl à 600 F
OK    [Android Galaxy S9+ portrait] facture confiée : « À encaisser »
OK    [Android Galaxy S9+ portrait] facture horodatée à l'instant de la saisie
OK    [Android Galaxy S9+ portrait] factures à encaisser visibles
OK    [Android Galaxy S9+ portrait] facture encaissée : cachet « PAYÉE »
OK    [Android Galaxy S9+ portrait] fiche serveuse : ses ventes
OK    [Android Galaxy S9+ portrait] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [Android Galaxy S9+ portrait] capture d'écran produite (MoApp_capture_29-11-2026_17h00m46.png)
OK    [Android Galaxy S9+ portrait] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [Android Galaxy S9+ portrait] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [Android Galaxy S9+ portrait] clôture étape 1 : point par personne
OK    [Android Galaxy S9+ portrait] clôture sans comptage confirmée
OK    [Android Galaxy S9+ portrait] journée clôturée, récapitulatif global généré
OK    [Android Galaxy S9+ portrait] hors ligne : appli, données et photos disponibles
OK    [Android Galaxy S9+ portrait] aucune erreur JavaScript
OK    [iPad (7e gén.) portrait] aucun débordement horizontal
OK    [iPad (7e gén.) portrait] heure en direct visible (secondes)
OK    [iPad (7e gén.) portrait] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [iPad (7e gén.) portrait] 11 photos visibles chargées
OK    [iPad (7e gén.) portrait] recherche « béninoise » : gamme trouvée
OK    [iPad (7e gén.) portrait] panier : La Béninoise 65 cl à 600 F
OK    [iPad (7e gén.) portrait] facture confiée : « À encaisser »
OK    [iPad (7e gén.) portrait] facture horodatée à l'instant de la saisie
OK    [iPad (7e gén.) portrait] factures à encaisser visibles
OK    [iPad (7e gén.) portrait] facture encaissée : cachet « PAYÉE »
OK    [iPad (7e gén.) portrait] fiche serveuse : ses ventes
OK    [iPad (7e gén.) portrait] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [iPad (7e gén.) portrait] capture d'écran produite (iOS ancien : image à enregistrer par appui long)
OK    [iPad (7e gén.) portrait] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [iPad (7e gén.) portrait] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [iPad (7e gén.) portrait] clôture étape 1 : point par personne
OK    [iPad (7e gén.) portrait] clôture avec comptage : écart de 200 F affiché
OK    [iPad (7e gén.) portrait] écart : explication obligatoire avant clôture
OK    [iPad (7e gén.) portrait] journée clôturée, récapitulatif global généré
OK    [iPad (7e gén.) portrait] hors ligne : appli, données et photos disponibles
OK    [iPad (7e gén.) portrait] aucune erreur JavaScript
OK    [iPad (7e gén.) paysage] aucun débordement horizontal
OK    [iPad (7e gén.) paysage] heure en direct visible (secondes)
OK    [iPad (7e gén.) paysage] zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)
OK    [iPad (7e gén.) paysage] 5 photos visibles chargées
OK    [iPad (7e gén.) paysage] recherche « béninoise » : gamme trouvée
OK    [iPad (7e gén.) paysage] panier : La Béninoise 65 cl à 600 F
OK    [iPad (7e gén.) paysage] facture confiée : « À encaisser »
OK    [iPad (7e gén.) paysage] facture horodatée à l'instant de la saisie
OK    [iPad (7e gén.) paysage] factures à encaisser visibles
OK    [iPad (7e gén.) paysage] facture encaissée : cachet « PAYÉE »
OK    [iPad (7e gén.) paysage] fiche serveuse : ses ventes
OK    [iPad (7e gén.) paysage] fiche produit : formats, prix, stock, ventes et vendeurs
OK    [iPad (7e gén.) paysage] capture d'écran produite (iOS ancien : image à enregistrer par appui long)
OK    [iPad (7e gén.) paysage] point provisoire : envoi WhatsApp, e-mail, Telegram proposés
OK    [iPad (7e gén.) paysage] WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)
OK    [iPad (7e gén.) paysage] clôture étape 1 : point par personne
OK    [iPad (7e gén.) paysage] clôture sans comptage confirmée
OK    [iPad (7e gén.) paysage] journée clôturée, récapitulatif global généré
OK    [iPad (7e gén.) paysage] hors ligne : appli, données et photos disponibles
OK    [iPad (7e gén.) paysage] aucune erreur JavaScript
OK    service worker : passage de 4.0.1 à 4.1.1
OK    aucune perte : 2 opérations, factures et chaîne intactes
OK    prix saisi par la gérante conservé après mise à jour (Guinness 750 F)

Résultat : 193 réussis, 0 échoués
```
