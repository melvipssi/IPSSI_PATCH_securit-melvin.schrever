# IPSSI_PATCH — version sécurisée (routes séparées + ORM Prisma)

## Ce qui a été corrigé
- Suppression des endpoints dangereux qui exécutaient du SQL envoyé par le client (`/query`, `/user`).
- Backend refactor : **routes / controllers / services**.
- Accès BD via **ORM Prisma** (SQLite).
- Sécurisation Express : **helmet**, **CORS restrictif**, **rate-limit**, validation **Zod**.

## Démarrage (Windows / VS Code)

### 1) Lancer le backend
Ouvre un terminal dans `backend/`, puis :

```bash
npm install
copy .env.example .env
npm run dev
```

Le serveur écoute sur : http://localhost:8000  
Test rapide : http://localhost:8000/health

### 2) Lancer le frontend
Ouvre un 2ᵉ terminal dans `frontend/my-app/`, puis :

```bash
npm install
npm start
```

Frontend : http://localhost:3000

## API (nouveaux endpoints)
- `GET /api/users` → liste des IDs
- `GET /api/users/:id` → récupère un user (sans password)
- `GET /api/users/populate/dev` → (DEV uniquement) insère 3 users random
- `GET /api/comments` → liste des commentaires
- `POST /api/comments` body JSON `{ "content": "..." }` → ajoute un commentaire
