# Rick & Morty Explorer

SPA Angular explorant l'API [Rick and Morty](https://rickandmortyapi.com) : personnages, lieux, épisodes, favoris persistants, dashboard statistiques et formulaire de contact.

## Lancer le projet

```bash
npm install
npm start
```

Ouvrir **http://localhost:4200**

Build production : `npm run build`

## Fonctionnalités réalisées

- [x] **5 modèles** (`Info`, `ApiResponse<T>`, `Character`, `Location`, `Episode`)
- [x] **5 services** (`Character`, `Location`, `Episode`, `Favoris`, `Storage`)
- [x] **10 pages** + routes + relations + lazy loading (`favoris`, `contact`) + 404
- [x] **5 composants dumb** + **2 pipes** (`status`, `truncate`)
- [x] Recherche RxJS (`debounceTime`, `distinctUntilChanged`, `switchMap`)
- [x] Pagination sur les 3 listes
- [x] Favoris persistants (`localStorage` via `StorageService`)
- [x] Dashboard avec `computed` (totaux API + répartition favoris)
- [x] Formulaire réactif validé (contact)
- [x] `OnPush` sur composants dumb et pages liste/détail
- [x] `pipe async` (pas de `subscribe()` manuel dans les templates)
- [x] **Bonus GraphQL** : liste des personnages via Apollo

## Design patterns

| Pattern | Où | Pourquoi |
|---------|-----|----------|
| **Singleton** | `providedIn: 'root'` sur tous les services | Une seule instance partagée (ex. `FavorisService`) |
| **Smart / Dumb** | Pages vs `CharacterCardComponent`, `PaginatorComponent`… | Pages = logique + données ; composants = affichage + `@input`/`@output` |
| **Repository** | `CharacterService`, `LocationService`, `EpisodeService` | Encapsulent les appels HTTP/GraphQL |
| **State local** | `FavorisService` avec `signal` + `computed` | État réactif sans librairie externe |
| **Lazy loading** | Routes `favoris`, `contact` (+ autres pages) | Réduit le bundle initial |
| **Facade** | `StorageService` | Abstraction de `localStorage` |

## GraphQL (bonus)

La liste **Personnages** utilise `CharacterService.getAllGraphql()` avec Apollo (`https://rickandmortyapi.com/graphql`).

**Avantage** : en une requête, on récupère chaque personnage **avec** son lieu et la liste de ses épisodes. En REST, il faudrait `GET /character` puis, pour chaque fiche, des appels vers `/location` et `/episode` (under-fetching).

## Structure

```
src/app/
├── components/   character-card, search-bar, paginator, loader, error-message
├── models/       info, api-response, character, location, episode
├── pages/        dashboard, lists, details, favoris, contact, not-found
├── pipes/        status, truncate
├── services/     character, location, episode, favoris, storage
└── utils/        extractIdFromUrl
```

## Réponses aux questions (soutenance)

### 1. Smart vs dumb ?

Un composant **smart** gère la logique métier, appelle les services et pilote l'état (ex. `CharactersListComponent`). Un composant **dumb** reçoit des données via `@input()`, émet des événements via `@output()` et n'injecte pas de service métier (ex. `CharacterCardComponent` qui affiche un personnage et émet `toggleFavori`).

### 2. Pourquoi `OnPush` ?

`OnPush` ne déclenche la détection de changements que si les `@input()` changent (référence), un événement DOM se produit, ou un signal/async pipe émet. Cela impose une **immutabilité** : on remplace les objets/tableaux plutôt que de les muter, ce qui rend le flux de données prévisible et performant.

### 3. `pipe async` vs `subscribe()` ?

Le `async` pipe s'abonne et **se désabonne automatiquement** à la destruction du composant. Un `subscribe()` oublié provoque des **fuites mémoire** et des mises à jour sur un composant déjà détruit.

### 4. `providedIn: 'root'` ?

C'est le pattern **Singleton** d'Angular : le service est enregistré au niveau racine. Il n'existe qu'**une seule instance** de `CharacterService` dans toute l'application.

### 5. `signal` vs `BehaviorSubject` ?

Les deux portent un état réactif. Les **signals** sont intégrés au framework (change detection, `computed`, `effect`) et plus simples pour l'état local synchrone. Pour les favoris, un `signal` + `effect` pour la persistance suffit sans RxJS.

### 6. `switchMap` et `debounceTime` ?

`debounceTime(300)` attend 300 ms après la dernière frappe avant d'émettre, évitant un appel API par touche. `switchMap` **annule** la requête précédente si une nouvelle recherche arrive — contrairement à `mergeMap` qui les exécuterait toutes (risque de résultats obsolètes).

### 7. Reactive Forms vs Template-driven ?

Les formulaires réactifs définissent la structure en TypeScript (`FormBuilder`, `Validators`), facilitent les tests, les validateurs complexes et un contrôle fin de l'état — idéal pour le formulaire contact avec règles strictes.

### 8. Relations via URLs ?

L'API REST renvoie des **URLs** (`episode[]`, `residents[]`, `characters[]`). On extrait l'id avec `url.split('/').pop()` (voir `utils/url.utils.ts`), puis `getMany([1,2,3])` sur `/api/character/1,2,3`.

### 9. Lazy loading `favoris` et `contact` ?

Ces pages sont chargées **à la demande** via `loadComponent`. Le bundle initial est plus léger ; l'utilisateur qui ne visite pas ces pages ne télécharge pas leur code.

### 10. GraphQL vs REST (bonus)

Requête `CharactersPage` : `characters { info results { … location { id name } episode { id name } } }`. Un seul aller-retour remplace : liste REST + N appels lieux + M appels épisodes pour enrichir l'affichage.

## Captures d'écran

Placer les images dans `screenshots/` (voir `screenshots/README.md`).

## Auteur

Projet TP Angular — Rick & Morty Explorer
