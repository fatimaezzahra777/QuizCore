# QuizCore API

API REST de gestion des classes et des évaluations, réalisée avec NestJS, TypeScript et MongoDB.

## Démarrage

1. Installer Node.js 20.19+ ou 22.12+ et MongoDB.
2. Depuis `api`, installer les dépendances avec `npm install`.
3. Copier `.env.example` vers `.env` et configurer `MONGODB_URI` et `JWT_SECRET`.
4. Démarrer l'API avec `npm run start:dev`.
5. Ouvrir `http://localhost:3000/api` pour utiliser Swagger.

## Rôles

- `FORMATEUR` : crée les classes et quiz, invite les apprenants et corrige les réponses Explain.
- `APPRENANT` : accepte les invitations, consulte les quiz publiés et soumet une tentative.

L'inscription se fait avec `POST /auth/register`. La connexion se fait avec `POST /auth/login`. Envoyer le jeton retourné dans l'en-tête `Authorization: Bearer <accessToken>`. Le jeton expire après 24 heures. `GET /auth/me` retourne le profil connecté.

## Parcours API

1. Le formateur crée une classe avec `POST /classes`.
2. Il invite un compte apprenant existant avec `POST /classes/:id/invitations`.
3. L'apprenant voit les invitations avec `GET /classes/invitations/mine`, puis répond sur `POST /classes/:id/invitations/accept` ou `POST /classes/:id/invitations/refuse`.
4. Le formateur crée un quiz avec `POST /classes/:classId/quizzes`, ajoute ses questions sur `POST /quizzes/:id/questions`, puis le publie sur `POST /quizzes/:id/publish`.
5. L'apprenant récupère les quiz d'une classe via `GET /classes/:classId/quizzes` et soumet une tentative avec `POST /quizzes/:quizId/attempts`.
6. Le formateur consulte `GET /attempts` et note chaque réponse Explain via `POST /attempts/:id/questions/:questionId/grade`.
7. L'apprenant consulte ses résultats finaux avec `GET /attempts/mine`.

Les routes protégées attendent un jeton JWT. Les routes de formateur et d'apprenant vérifient le rôle et l'appartenance à la ressource. Une tentative est unique par apprenant et quiz. Les réponses QCM sont corrigées automatiquement; une question Explain reste en attente jusqu'à la note du formateur.

## Structure

- `src/auth` : inscription, connexion et vérification JWT.
- `src/users` : comptes utilisateurs.
- `src/classes` : classes, invitations et adhésions.
- `src/quizzes` : quiz, questions et publication.
- `src/attempts` : soumissions, correction et résultats.

## Commandes

Dans le dossier `api` : `npm run build`, `npm run start:dev` et `npm test`.
