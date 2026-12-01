# ORBITAL · Sound Beyond Limits

**🌐 Voir le site en ligne : [https://estebanbaigts.github.io/Orbital/](https://estebanbaigts.github.io/Orbital/)**

Landing page immersive pour **ORBITAL One**, un casque audio haut de gamme fictif.
Le casque, modélisé en 3D temps réel, est le personnage principal : il tourne, se
décompose, change de matière et se met en scène au fil du scroll, du premier au
dernier écran.

**Stack :** React 18 · TypeScript · Vite · Three.js · React Three Fiber · Drei · GSAP + ScrollTrigger · Lenis · Zustand

---

## Démarrer

```bash
npm install
npm run dev         # serveur de dev → http://localhost:5173
npm run build       # vérification TypeScript + build de production dans dist/
npm run preview     # sert le build de production
npm run typecheck   # TypeScript seul
```

Le build utilise des chemins relatifs (`base: './'`) : le dossier `dist/` peut être
servi depuis n'importe quel sous-chemin (GitHub Pages, hébergement statique…).

---

## Le parcours

| Section | Ce qui se passe |
|---|---|
| **Hero** | Le casque flotte et tourne lentement, réagit à la souris et se fait pivoter au glisser. Titre ORBITAL, slogan, CTA *Explore the product*. |
| **Design** | Rotation à plus de 360°, la caméra suit le produit. 4 étapes (arceau, coques, coussins, anneau lumineux) : la pièce concernée reste éclairée, le reste s'assombrit. |
| **Engineering** | Le casque explose en ses composants internes (haut-parleur, carte électronique, batterie, chambre acoustique, capot), présentés un par un, puis se reconstruit. |
| **Materials** | Noir mat, aluminium brossé ou titane : la matière change instantanément sur le modèle, avec une transition douce. Rotation libre au glisser, avec inertie. |
| **Experience** | Trois plans cinématiques : gros plan sur l'anneau, contre-plongée, plongée, avec une lumière qui balaie le produit. |
| **Final CTA** | Le casque revient à sa pose initiale, le slogan apparaît, *Discover ORBITAL* ouvre la fiche technique complète. |

---

## Architecture

```
src/
├─ main.tsx / App.tsx        Point d'entrée, assemblage des couches (scène 3D, UI, sections)
├─ styles.css                Design system : tokens, typographie, layouts, responsive
│
├─ config/
│  ├─ sections.ts            ★ Source unique de vérité : hauteur de chaque section en vh
│  └─ model.ts               Choix du modèle : procédural ou fichier GLB
│
├─ state/
│  ├─ rig.ts                 Cibles d'animation mutables (pose, caméra, lumières, explosion…)
│  └─ store.ts               État React (Zustand) : chargement, finition, section/étape active
│
├─ animation/
│  ├─ lenis.ts               Scroll fluide branché sur le ticker GSAP + helpers de navigation
│  ├─ choreography.ts        ★ Timeline GSAP maître : toute la mise en scène du scroll
│  └─ useStepSwap.ts         Primitive d'apparition/disparition des textes par étape
│
├─ three/
│  ├─ Scene.tsx              Canvas, brouillard, résolution adaptative, précompilation des shaders
│  ├─ Lighting.tsx           Éclairage studio (Lightformers), ombres, contre-jour, lumière balayante
│  ├─ CameraRig.tsx          Caméra amortie, recul automatique selon le format d'écran
│  ├─ ProductRig.tsx         Applique le rig au casque : pose, explosion, focus, finition, glisser
│  └─ headphones/
│     ├─ ProceduralHeadphones.tsx   Hiérarchie du modèle 3D
│     ├─ geometries.ts       Géométries partagées entre les deux côtés
│     ├─ textures.ts         Textures générées (métal brossé, cuir, grille, circuit imprimé)
│     ├─ materials.ts        MeshPhysicalMaterial, groupes de focus, transitions de finition
│     ├─ finishes.ts         Les trois finitions
│     ├─ explode.tsx         Système d'explosion (<Explodable>)
│     ├─ context.ts          Contexte React des matériaux
│     └─ GLBHeadphones.tsx   Remplaçant GLB prêt à l'emploi
│
├─ sections/                 Une section = un composant (Hero, Design, Engineering…)
├─ components/               Loader, Nav + rail de progression, FinishPicker, DragSurface, SpecSheet
└─ data/content.ts           Tous les textes et caractéristiques techniques
```

### Le principe central : un scroll, une timeline, un rig

```
scroll ─► Lenis ─► ScrollTrigger ─► timeline.time(t) ─► rig ─► useFrame (amorti) ─► scène 3D
                                         │
                                         └─► section / étape active ─► store ─► textes, focus
```

1. **`config/sections.ts`** définit la hauteur de chaque section en `vh`. Les sections
   l'utilisent pour leur hauteur CSS, la timeline pour son timing : les deux ne
   peuvent pas se désynchroniser.
2. **`animation/choreography.ts`** construit **une seule** timeline GSAP dont la durée
   est égale à la hauteur scrollable en vh. Une interpolation placée à `t = 500`
   joue donc exactement quand on a scrollé 5 écrans. Pas de ScrollTriggers
   concurrents qui se battent pour les mêmes propriétés.
3. La timeline n'anime pas Three.js directement : elle anime **`rig`**, un simple
   objet JS. **`ProductRig`**, **`CameraRig`** et **`Lighting`** lisent ces cibles à
   chaque image et s'en rapprochent avec un amortissement (`MathUtils.damp`). Le
   mouvement reste fluide quel que soit le geste de scroll, et aucun re-rendu React
   n'a lieu pendant l'animation.
4. À chaque mise à jour du scroll, la section et l'étape actives sont déduites et
   poussées dans le **store** (uniquement si elles changent). Les textes
   (`useStepSwap`) et la mise en évidence des pièces (`rig.focus`) en découlent.

### Le modèle 3D

Construit entièrement en géométries Three.js (tores, tours/lathe, cylindres…),
organisé comme un vrai produit :

```
orbital
├─ headband        arceau, coussin, ligne lumineuse, embouts
├─ side_L / side_R glissière, tige, fourche, charnières
│  └─ cup          repère local : +Y pointe vers l'extérieur de la tête
│     ├─ shell     coque, microphones ANC
│     ├─ cap       capot brossé, anneau lumineux, logo
│     ├─ battery
│     ├─ pcb       carte, puce, contacts
│     ├─ driver    membrane, aimant, bobine, châssis
│     ├─ baffle    grille acoustique
│     └─ cushion
```

- **Explosion :** chaque nœud enveloppé dans `<Explodable>` enregistre sa position
  de repos et un décalage. Une seule valeur (`rig.explode`, de 0 à 1) pilote tout,
  avec un délai par pièce pour qu'elles se détachent les unes après les autres.
- **Matériaux :** chaque mesh référence une clé de matériau (`shell`, `ring`,
  `cushion`…). C'est ce qui permet de changer de finition, de mettre en évidence un
  groupe de pièces et de remplacer le modèle sans toucher à la géométrie.
- **Aucun asset externe :** les textures sont générées dans un canvas au
  démarrage et l'éclairage d'environnement est fait de Lightformers, sans image HDRI
  à télécharger.

### Remplacer le modèle par un GLB

1. Exporter depuis Blender avec ces noms d'objets : `headband`, `side_L`, `side_R`,
   puis sous chaque côté `cap`, `battery`, `pcb`, `driver`, `baffle`, `cushion`
   (+Y local orienté vers l'extérieur).
2. Préfixer les meshes par leur clé de matériau : `shell__outer`, `ring__light`…
   (clés valides : `MAT_KEYS` dans `materials.ts`).
3. Placer le fichier dans `public/models/` et indiquer dans `src/config/model.ts` :
   `{ type: 'glb', url: './models/orbital.glb' }`.

L'explosion, les mises en évidence, les finitions et toute la chorégraphie
continuent de fonctionner sans autre modification.

---

## Ajuster la mise en scène

- **Durée d'une section :** modifier son `h` dans `config/sections.ts`. Les timings
  qui en dépendent sont recalculés.
- **Pose de la caméra ou du casque à un moment donné :** ajouter ou modifier un
  appel `span({...}, début, fin)` dans `choreography.ts`. Les valeurs disponibles
  sont listées et commentées dans `state/rig.ts`.
- **Textes :** tout est dans `data/content.ts`.
- **Nouvelle finition :** ajouter une entrée dans `finishes.ts` et son id dans `FINISH_ORDER`.

---

## Performance & qualité

- **Chargement réel :** la barre suit le chargement des polices, la génération des
  textures, la compilation des shaders et les premières images rendues. Rien ne
  saccade au moment où le site apparaît.
- **Résolution adaptative :** le ratio de pixels baisse automatiquement si
  l'appareil ralentit (`PerformanceMonitor`).
- **Géométries partagées** entre les deux écouteurs, ressources libérées au démontage.
- **Découpage du bundle** : three, r3f et animation dans des fichiers séparés.
- **Mobile :** recul de caméra et brouillard adaptés au format, textes en bas
  d'écran, rotation au doigt via `touch-action: pan-y` (le scroll vertical reste natif).
- **Accessibilité :** vrais boutons partout, focus visible, `aria-*` sur les
  contrôles, fiche technique fermable avec Échap.
