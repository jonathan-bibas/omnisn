OmniSN
=======

Initial repository setup.

Getting Started
---------------
- Server: `cd server && npm run start:dev`
- Client: `cd client && npm run dev`
- Start both: from repo root run `npm run dev`

Environment
-----------
- Server env:
  - `PORT=3000`
  - `CLIENT_ORIGIN=http://localhost:5173`
- Client env (Vite):
  - `VITE_API_BASE_URL=http://localhost:3000`

Product Flow (MVP)
------------------
1. Profil (onglet 1)
   - Renseignez le nom (obligatoire), description, website (URL valide)
   - Cliquez "Save Changes"
2. Connexions (onglet 2)
   - Connectez Google et/ou Facebook (placeholders pour MVP)
3. Sync (onglet 3)
   - Lancez "Sync Now" pour pousser le profil (stub en file d'attente)

Notes techniques
---------------
- Backend: NestJS (in-memory) avec endpoints profiles/providers/sync
- Frontend: React + Vite, UI à onglets, CORS activé (http://localhost:5173)
- Prochaines étapes: OAuth Google/Facebook, persistance DB, validation DTO

License
-------
This project currently has no license specified.


