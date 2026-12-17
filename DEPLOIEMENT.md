# Déploiement HARCHIVE — Production

Production : **https://harchive.net** (`www.harchive.net` redirige vers `harchive.net`).
Hébergement : serveur `187.124.54.26`, géré par **Easypanel** (projet `harchive`).

## Architecture

```
Client (navigateur)
  │
  └─► Traefik d'Easypanel (ports 80/443, certificats Let's Encrypt)
        ├── harchive.net      → service harchive (Caddy, port 80)
        │                         ├── /api/* → service harchive-api (Node.js, port 3000)
        │                         └── /*     → frontend statique (dist/)
        └── www.harchive.net  → redirection 301 vers https://harchive.net
```

| Service Easypanel | Rôle | Build |
|---|---|---|
| `harchive` | Frontend Vite servi par Caddy | `Dockerfile` + `Caddyfile` à la racine |
| `harchive-api` | Backend Node.js | dossier `backend/` |
| `mysql` | Base de données | service MySQL d'Easypanel |

## Mettre en production

Easypanel récupère le code depuis GitHub (`louis-Q14/harchive-main`, branche `master`).

1. Commiter et pousser sur `master`.
2. Dans Easypanel, cliquer **Deploy** sur le service modifié (`harchive` pour le frontend,
   `harchive-api` pour le backend). Le push seul ne redéploie pas.
3. Vérifier https://harchive.net.

Pour tester le build en local avant de pousser :

```bash
npm install
npm run build          # doit se terminer sans erreur
```

## Variables d'environnement

Elles se règlent dans Easypanel, onglet **Environment** de chaque service (pas dans le repo).
Le modèle est `backend/.env.example`.

`harchive-api` : `NODE_ENV=production`, `PORT=3000`, `CORS_ORIGIN=https://harchive.net`,
`MYSQL_*`, `JWT_SECRET`, etc.

## Domaines et HTTPS

- `harchive.net` est déclaré dans Easypanel (service `harchive`, onglet **Domains**).
- `www.harchive.net` n'est **pas** déclaré dans Easypanel : il est géré par
  [deploy/traefik/harchive-www.yaml](deploy/traefik/harchive-www.yaml), copié sur le serveur dans
  `/etc/easypanel/traefik/config/harchive-www.yaml`. Traefik le recharge tout seul.

  ```bash
  scp deploy/traefik/harchive-www.yaml root@187.124.54.26:/etc/easypanel/traefik/config/
  ```

  Si un jour `www.harchive.net` est ajouté directement dans Easypanel, supprimer d'abord ce fichier
  sur le serveur pour éviter deux routes sur le même domaine.

Le site envoie HSTS : un domaine sans certificat valide est bloqué par le navigateur, sans contournement possible.

## Checklist avant mise en production

- [ ] `npm run build` se termine sans erreur
- [ ] `JWT_SECRET` est une clé aléatoire de 64+ octets
- [ ] `MYSQL_PASSWORD` est un mot de passe fort (pas celui de dev)
- [ ] `CORS_ORIGIN=https://harchive.net`
- [ ] `ADMIN_SEED_PASSWORD` et `SUPERADMIN_SEED_PASSWORD` sont renouvelés
- [ ] `npm audit` ne montre aucune vulnérabilité critique
- [ ] Les uploads sont sur un volume persistant (volume `harchive-api` dans Easypanel)
