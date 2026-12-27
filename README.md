# Binôme INF341

Application web mobile-first (**Next.js 14**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lottie**) conçue pour permettre aux étudiants d’**INF341 (Réseaux locaux sans fils)** à l’Université de Yaoundé I de retrouver rapidement leur binôme de TP et de le contacter directement sur **WhatsApp** ou par **e-mail**, tout en protégeant les données personnelles.

- **Démo en ligne :** [mon-binome-five.vercel.app](https://mon-binome-five.vercel.app/)
- **Auteur :** Noumbi Joël

## Fonctionnalités

- **Recherche flexible** : par numéro de groupe seul, par matricule seul, ou par combinaison groupe + matricule (casse et espaces normalisés automatiquement).
- **Contact WhatsApp sécurisé** : les numéros de téléphone ne sont **jamais** renvoyés côté client. Le bouton déclenche une redirection serveur signée (`GET /api/whatsapp?token=...`) via HMAC-SHA256 avant de rediriger vers `wa.me`.
- **Contact e-mail de secours** : option secondaire discrète (`mailto:` pré-rempli) affichée si le numéro WhatsApp n’est plus actif ou absent.
- **Section Anomalies repliable** : recense les doublons multi-groupes, le groupe incomplet et les étudiants sans groupe (sans exposer aucun téléphone, e-mail ni matricule).
- **Animations adaptatives** : grille **Dot Matrix** interactive (ondes, curseur ambre, parallaxe au scroll) sur ordinateur, et animation **Constellation** fluide (nœuds connectés et interactions tactiles) sur mobile.
- **Modale d’aide interactive** : assistant animé (Lottie chargé à la demande) permettant de signaler une erreur ou demander le retrait de ses informations.

## Architecture du projet

```text
MonBinome/
├── data/
│   ├── mock/                  # Données fictives (suivies par Git pour le mode démo)
│   │   ├── anomalies.mock.json
│   │   └── students.mock.json
│   ├── private/               # Données réelles (EXCLUES de Git via .gitignore)
│   │   ├── anomalies.json
│   │   ├── inf341_profils.json
│   │   └── students.json
│   └── public/                # Ressources publiques embarquées (Lottie JSON)
│       └── Live chatbot.json
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── helper-bot/    # Sert l’animation Lottie de la modale d’aide
│   │   │   ├── icon/          # Sert le favicon du projet
│   │   │   ├── lookup/        # Recherche sécurisée et rate-limitée
│   │   │   ├── photo/         # Sert la photo du créateur
│   │   │   └── whatsapp/      # Redirection HMAC-signée vers WhatsApp
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── robots.ts          # Bloque l’indexation (noindex, nofollow)
│   ├── components/
│   │   ├── AnomaliesSection.tsx
│   │   ├── BinomeFinder.tsx
│   │   ├── FooterSignature.tsx
│   │   ├── HelperBotLottie.tsx
│   │   ├── NetworkBackground.tsx
│   │   └── NodeConnectReveal.tsx
│   └── lib/
│       ├── data.ts            # Chargement serveur mock / réel
│       ├── rate-limit.ts      # Limitation par IP et par matricule
│       ├── security.ts        # Signature & vérification HMAC-SHA256
│       └── types.ts
├── icon.jpg                   # Icône / favicon du site
├── joel.jpg                   # Photo de profil de la signature
├── next.config.mjs            # En-têtes de sécurité HTTP, CSP & file tracing
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Démarrage local (mode démo)

Le projet fonctionne immédiatement sans données privées grâce au mode `mock` :

```bash
npm install
npm run dev
```

Ouvre ensuite `http://localhost:3000`.

### Scénarios de test (`DATA_MODE=mock`)

| Cas | Groupe | Matricule | Résultat attendu |
| :--- | :---: | :---: | :--- |
| Recherche complète + WhatsApp | `1` | `24G0001` | Animation de connexion + bouton WhatsApp (numéro masqué) |
| Mauvais matricule | `1` | `99Z9999` | Message d’erreur ciblé |
| Binôme sans numéro, avec e-mail | `2` | `24G0003` | Message de repli + lien `mailto:` pré-rempli |
| Binôme sans numéro ni e-mail | `3` | `24G0005` | Lien direct vers la plateforme pédagogique INF341 |
| Groupe solo (incomplet) | `17` | `24G0017` | Alerte de groupe incomplet |

## Variables d’environnement (`.env.local`)

```env
# "mock" pour la démo publique, "real" pour les données privées dans data/private/
DATA_MODE=mock

# Clé secrète aléatoire (>= 32 caractères) pour signer les liens WhatsApp
HMAC_SECRET=remplace-par-une-cle-aleatoire-longue

# Contact de la modale d’aide et de la signature
CONTACT_EMAIL=jlnoumbioe@gmail.com
CONTACT_WHATSAPP=237695134684

# Limitation de tentatives (optionnel)
RATE_LIMIT_IP_MAX=12
RATE_LIMIT_MATRICULE_MAX=6
RATE_LIMIT_WINDOW_MS=600000
```

## Sécurité & vie privée

- `/data/private/`, `.env*.local` et tous les exports bruts (`students.json`, `anomalies.json`, `inf341_*.json`, `*.pdf`) sont **strictement exclus de Git** via `.gitignore`.
- Aucune route API ne liste les étudiants ou les groupes.
- En-têtes HTTP renforcés dans `next.config.mjs` (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Robots-Tag: noindex, nofollow`).
- Rate limiting côté serveur contre l’énumération (HTTP `429`).

## Déploiement (Vercel)

1. Publie le dépôt sur GitHub (vérifie avec `git status` que `data/private/` n’est jamais suivi).
2. Connecte le dépôt sur [Vercel](https://vercel.com) et configure les variables d’environnement (`DATA_MODE`, `HMAC_SECRET`, `CONTACT_EMAIL`, `CONTACT_WHATSAPP`).
3. Pour un déploiement privé incluant `data/private/` côté serveur uniquement, utilise `npx vercel --prod` (configuré via `.vercelignore` et `outputFileTracingIncludes` dans `next.config.mjs`).
