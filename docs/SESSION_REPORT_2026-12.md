# Rapport de session — décembre 2026 (PROMPT_PROJET.md)

Session autonome du 3 décembre 2026. Rien n'a été publié ni programmé. Tout est poussé sur des branches
`claude/…` ; aucune PR ouverte, rien sur `main`.

## Résumé
- **4 vidéos rendues** (DA 2) : Sykes-Picot (EP 11), Partition 1947 (EP 12), remasters Alaska et Louisiana.
- **5 épisodes prêts sauf la voix** : Germany 1945, Yugoslavia 1991, Austria-Hungary 1918, Ireland 1921, RECEIPTS
  airline-100. Sources, données carte, cue sheet, pré-vol et planches de stills sont faits.
- **Blocage principal** : ElevenLabs refuse les appels (403) depuis l'environnement cloud par défaut de cette
  session. L'environnement « redrawn-reels » (qui a la clé) n'est pas sélectionnable depuis ici.
- Live Nation : abandonné (ta réponse du 3 déc.). airline-100 le remplace.

## Tableau des épisodes
| Épisode | Branche | Statut | Durée | Viralité | Fichier |
|---|---|---|---|---|---|
| EP 11 `sykes-picot-1916` | `claude/sykes-picot-1916` | rendu, 2 passes reel-review + virality, kit de post prêt | 55,2 s | 82/100 · 8,2/10 | `out/sykes-picot-1916.mp4` |
| EP 12 `partition-1947` | `claude/partition-1947` | rendu, 3 passes reel-review + virality, kit de post prêt | 51,8 s | 89/100 · 8,9/10 | `out/partition-1947.mp4` |
| EP 2 `alaska-1867-v2` (remaster DA 2) | `claude/remasters-dec` | rendu, stills vérifiés, pas de passe d'agents | 55,7 s | — (original 9/10) | `out/alaska-1867-v2.mp4` |
| EP 3 `louisiana-1803-v2` (remaster DA 2) | `claude/remasters-dec` | rendu, stills vérifiés, pas de passe d'agents | 54,0 s | — (original 8,5/10) | `out/louisiana-1803-v2.mp4` |
| EP 13 `germany-1945` (explainer) | `claude/germany-1945` | prêt sauf voix | à mesurer | — | — |
| EP 14 `yugoslavia-1991` (guess/countdown) | `claude/yugoslavia-1991` | prêt sauf voix | à mesurer | — | — |
| EP 15 `austria-hungary-1918` (explainer, DATES VARY) | `claude/austria-hungary-1918` | prêt sauf voix | à mesurer | — | — |
| EP 16 `ireland-1921` (myth-bust) | `claude/ireland-1921` | prêt sauf voix | à mesurer | — | — |
| RECEIPTS #012 `airline-100` | `claude/airline-100` | prêt sauf voix | à mesurer | — | — |

`claude/integration-dec` réunit tout (branches de départ fusionnées + toutes les branches ci-dessus), `npm test`
vert (44 épisodes, 0 en échec), `docs/BOARD.md` régénéré, backlogs des deux bibles mis à jour.
`out/` n'est pas versionné : les vidéos sont dans les fichiers du projet (`reels/`).

## Prochaine étape pour les 5 épisodes sans voix
Dans une session lancée avec l'environnement « redrawn-reels » : `pipeline/render.sh <id>` (voix → musique → rendu),
puis stills, reel-reviewer et virality-reviewer, puis `pipeline/post.sh <id>`. Les cues sont calés sur une estimation
du débit : prévoir une passe d'ajustement après la vraie voix.

## Chiffres à cocher avant publication
**airline-100 (Delta 10-K, exercice 2025, en millions $)** — lus dans la copie SEC du communiqué du 13 janv. 2026
(annexe 99.1), pas dans le 10-K lui-même :
revenus 63 364 · salaires 17 520 · carburant 9 819 · amortissements 2 443 · location d'avions 542 · maintenance
2 432 · redevances d'atterrissage et loyers 3 564 · transporteurs régionaux 2 553 · activités annexes et raffinerie
5 987 · services sous-traités 4 617 · commissions 2 485 · service passagers 1 855 · intéressement 1 337 · autres 2 388
· total charges 57 542 · résultat opérationnel 5 822. Découpage par 100 $ = notre calcul (28/15/9/9/30, reste 9).
Raffinerie de Trainer achetée en 2012 (communiqué Delta du 30 avril 2012).

**REDRAWN** (Britannica n'a pas pu être ouvert depuis le cloud) :
- Sykes-Picot : Transjordanie « avril 1921 », San Remo « 25 avril 1920 » ; à écouter : Georges-Picot, François,
  Transjordan, Mosul.
- Partition : chiffres Britannica sur les déplacés et les morts (à l'écran : « 10–20 million · estimates vary ») ;
  à écouter : Radcliffe, Punjab, Bengal.
- Germany : dates Britannica ; à écouter : Neisse, Oder.
- Yugoslavia : dates de la guerre des Dix Jours et de fin de guerre ; décompte des reconnaissances du Kosovo
  (aucun nombre à l'écran, « DISPUTED ») ; à écouter : Herzegovina, Montenegro, Kosovo.
- Austria-Hungary : 28 oct., 31 oct., 12 nov. 1918 ; les 72 % (territoire perdu par la Hongrie, Trianon) ;
  à écouter : Czechoslovakia, Budapest.
- Ireland : dates du Government of Ireland Act et formulation du Council of Ireland ; à écouter : Belfast, Dublin.

## Questions pour toi
1. **Environnement** : sélectionner « redrawn-reels » dans les réglages du projet pour que la prochaine session
   enregistre les voix.
2. **Durée** : STUDIO.md §12 dit « reels ≥ 60 s », PROMPT_PROJET dit 40–58 s. J'ai suivi le prompt. Laquelle garder ?
3. **Ireland** : le verdict « Partly true » sur un sujet sensible te convient-il ?
4. **Portraits** : pas de portrait domaine public utilisé pour Sykes, Picot et Radcliffe (rien de sûr trouvé en
   CC BY / DP depuis le cloud). En chercher sur ton PC ?
5. **Fonds Gemini** : `BACKDROPS.md` (8 prompts chacun) pour Sykes-Picot et Partition. L'intégration dans
   `src/atlas` n'est pas codée.
6. **Remasters** : passer reel-reviewer + virality-reviewer et générer leur kit (le titre et la légende des
   originaux peuvent servir) ?
7. **Sujet RECEIPTS de remplacement** de Live Nation : candidats du backlog, Disney (« les parcs paient les films »)
   ou un autre de ton choix.

## Ce qui a échoué et pourquoi
- **ElevenLabs** : 403 du proxy de l'environnement par défaut. Cause : la clé n'est injectée que dans
  l'environnement « redrawn-reels », que cette session n'a pas pu choisir.
- **Wikipedia / Britannica en direct** : bloqués depuis le cloud ; faits vérifiés via des agents de lecture web et la
  recherche, divergences notées « dates vary ».
- **SEC / sites IR** : bloqués ; les chiffres Delta viennent de la copie SEC du communiqué lue par l'agent web.
- **Stills** : le téléchargement de Chrome par `render-session.mjs` échouait (remotion.media) ; corrigé pour utiliser
  le Chromium préinstallé.
- **npm test** : les cue sheets réservées à raea faisaient échouer le pré-vol ; elles passent maintenant en
  avertissements (`renderer: "raea/…"`).
- Le time-box raea (optionnel) n'a pas été fait : la compilation cloud de raea échoue déjà sur ce repo (connu).

## Suite du 3 décembre (réponses d'Ilias)
- **Durée : 60 s minimum** (STUDIO.md §12 l'emporte). Scripts allongés et sourcés : germany-1945 (blocus de Berlin,
  3,5 millions de départs, mur de plus de 150 km), yugoslavia-1991 (deux provinces autonomes, siège de Sarajevo
  1 425 jours, vote du Monténégro), austria-hungary-1918 (51 millions d'habitants, manifeste du 16 oct., 11 nov.,
  64 % de la population), ireland-1921 (lettre de Lloyd George de 1916, rapport publié en 1969, frontière extérieure
  de l'UE), airline-100 (82 $ sur 100 viennent des billets, moins de 30 $ de profit par client), sykes-picot-1916 et
  partition-1947 (nouvelle voix nécessaire : les vidéos de 55 et 52 s rendues plus tôt sont trop courtes).
  Les remasters gardent leur voix d'origine (54–56 s) : sous la règle, à réécrire si on les veut.
- Verdict « Partly true » (Irlande) : validé.
- Remasters : pas de passe d'agents ni de kit (réponse « non »).
- Live Nation : déjà posté par Ilias ; le dernier reel posté est Ferrari.
- Portraits Sykes, Picot, Radcliffe : rien sur le PC, et Commons est bloqué depuis le cloud comme depuis le PC.
