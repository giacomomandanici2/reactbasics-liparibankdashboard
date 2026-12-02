# LipariBank Dashboard

Demo didattica di una dashboard bancaria realizzata con **React + TypeScript + Vite**. L'applicazione permette di effettuare un login simulato, consultare i conti, il saldo totale e i movimenti, filtrare le transazioni, aprire il dettaglio di un conto e compilare un form di bonifico.

La repository contiene un solo progetto React (`lipari-bank-dashboard/`) più un file `db.json` che fa da database mock.

## Cosa fa l'applicativo

- **Login mock**: valida email e password lato form, poi autentica con un thunk Redux (utente demo `mario@test.it`, password di almeno 6 caratteri).
- **Accesso protetto**: le pagine principali sono raggiungibili solo se autenticati; altrimenti si viene reindirizzati a `/login`.
- **Dashboard**: mostra il saldo totale dei conti, le card dei conti e l'elenco dei movimenti con filtri e totali.
- **Conti**: elenco dei conti con IBAN parziale, saldo formattato in EUR e badge `PRIVATE` / `BUSINESS`.
- **Dettaglio conto**: mostra i dati del conto selezionato e un form per un nuovo bonifico.
- **Tema light/dark**: salvato in `localStorage` e applicato al `body`.
- **Notifiche**: campanella con badge delle non lette e dropdown simulato.
- **Stati di caricamento e errore**: skeleton durante il fetch, messaggio di errore con pulsante "Riprova".

## Struttura del repository

```text
reactbasics-liparibankdashboard/
├── README.md                  # questa documentazione
├── db.json                    # database mock (accounts, movements)
└── lipari-bank-dashboard/
    ├── index.html             # HTML di ingresso, mount su #root
    ├── vite.config.ts         # plugin React, proxy /api, config Vitest
    ├── package.json           # dipendenze e script
    └── src/
        ├── main.tsx           # bootstrap React
        ├── App.tsx            # router e definizione delle route
        ├── core/
        │   ├── layout/        # AppShell, Header, Sidebar, NotificationBell
        │   └── routing/       # ProtectedRoute
        ├── features/
        │   ├── auth/          # LoginPage (versione Context) + test
        │   └── dashboard/     # pagine e componenti di dominio
        ├── shared/components/ # componente generico Counter + test
        ├── store/             # Redux store, slice, Context, hook tipizzati
        ├── hooks/             # useApi
        ├── services/          # accountService
        ├── utils/             # SkeletonLoader
        └── types/             # modelli TypeScript condivisi
```

## Avvio del progetto

Il frontend si appoggia a un server REST mock sulla porta **3001**: Vite inoltra le richieste `/api/...` a `http://localhost:3001` e rimuove il prefisso `/api` (`vite.config.ts:8-16`).

```bash
cd lipari-bank-dashboard
npm install
npx json-server --watch ../db.json --port 3001
npm run dev
```

Poi apri l'URL mostrato da Vite e accedi con:

- **Email**: `mario@test.it`
- **Password**: qualsiasi stringa di almeno 6 caratteri (es. `password`)

Script disponibili (`package.json:6-12`):

| Comando        | Cosa fa                                      |
| -------------- | -------------------------------------------- |
| `npm run dev`  | avvia il dev server Vite con HMR             |
| `npm run build`| typecheck (`tsc -b`) + build di produzione   |
| `npm run lint` | esecuzione di ESLint                         |
| `npm run preview` | anteprima della build                     |
| `npm test`     | esecuzione dei test con Vitest               |

## Routing e flusso dell'applicazione

Le route sono definite in `src/App.tsx:13-29` dentro un `BrowserRouter`.

| Route                  | Componente           | Accesso                         |
| ---------------------- | -------------------- | ------------------------------- |
| `/`                    | `LoginPage`          | pubblico                        |
| `/login`               | `LoginPage`          | pubblico                        |
| `/dashboard`           | `DashboardPage`      | protetto, dentro `AppShell`     |
| `/accounts`            | `AccountsPage`       | protetto, dentro `AppShell`     |
| `/accounts/:accountId` | `AccountDetailPage`  | protetto, dentro `AppShell`     |
| `*`                    | `NotFoundPage`       | pagina 404                      |

`ProtectedRoute` controlla lo stato Redux: se è in caricamento mostra "Caricamento...", se non è autenticato reindirizza a `/login` salvando la posizione di origine in `location.state`, altrimenti renderizza il figlio tramite `<Outlet />`.

## Componenti e responsabilità

### Entry point e infrastruttura

| File / componente | Cosa fa | Cosa usa al suo interno |
| ----------------- | ------- | ----------------------- |
| `src/main.tsx` | Crea la root React e monta l'app | `createRoot`, `StrictMode`, `Provider` di Redux, `ThemeProvider` |
| `src/App.tsx` | Dichiara il router e l'albero delle route | `BrowserRouter`, `Routes`, `Route`, import statici delle pagine |
| `src/core/layout/AppShell.tsx` | Layout comune: Header + Sidebar + area contenuti | `<Outlet />` di React Router, CSS flessibile `.app-shell` / `.app-body` |
| `src/core/routing/ProtectedRoute.tsx` | Guard di autenticazione | `useAppSelector`, `Navigate`, `useLocation`, `Outlet` |

### Layout

| Componente | Cosa fa | Cosa usa al suo interno |
| ---------- | ------- | ----------------------- |
| `Header.tsx` | Mostra logo, saluto all'utente autenticato, pulsante tema e campanella | Redux selectors (`selectIsAuthenticated`, `selectUser`), `useTheme`, stili inline condizionati, `NotificationBell` |
| `Sidebar.tsx` | Menu verticale Dashboard / Conti / Movimenti | `NavLink` con classe attiva calcolata da `isActive` |
| `NotificationBell.tsx` | Dropdown notifiche con badge e conteggio non lette | `useState`, `useEffect` con `setTimeout` e cleanup, `stopPropagation`, stato `isLoading` |

### Pagine e componenti di dominio

| Componente | Cosa fa | Cosa usa al suo interno |
| ---------- | ------- | ----------------------- |
| `LoginPage.tsx` (quello in `features/dashboard/components/`, usato dalle route) | Form di login, invia le credenziali e torna alla pagina di origine | `react-hook-form`, `useAppDispatch`, thunk `loginAsync`, `useNavigate`, `useLocation`, validazione email/password |
| `DashboardPage.tsx` | Saldo totale, griglia conti, lista movimenti, gestione loading/errore/vuoto | `useApi` (due chiamate), `Intl.NumberFormat`, `AccountCard`, `TransactionList`, `SkeletonLoader` |
| `AccountsPage.tsx` | Elenco dei soli conti | `useApi`, `AccountCard`, `SkeletonLoader`, gestione errori con `refetch` |
| `AccountCard.tsx` | Card del conto: nome, ultime 6 cifre dell'IBAN, saldo, badge e pulsante "Aggiorna" | `useState` per il refresh simulato (1s), `useNavigate`, `MouseEvent.stopPropagation`, `Intl.NumberFormat` |
| `AccountDetailPage.tsx` | Dettaglio del conto selezionato e sezione bonifico | `useParams`, guard su `accountId`, `useApi`, `TransferForm`, `SkeletonLoader` |
| `TransferForm.tsx` | Form bonifico con importo, IBAN e causale | `useForm` di react-hook-form, validazione `required` / `min` / `maxLength`, `mode: "onChange"`, submit con `alert` dimostrativo |
| `TransactionList.tsx` | Filtra i movimenti, mostra la lista e i totali entrate/uscite | `useReducer` con lo store dei filtri, `useCallback`, `FilterPanel`, `TransactionItem`, `Intl.NumberFormat` |
| `TransactionItem.tsx` | Singola riga movimento con importo, badge entrata/uscita e note | `React.memo`, `DOMPurify.sanitize` prima di `dangerouslySetInnerHTML` |
| `MovementRow.tsx` | Variante di riga movimento con data, importo colorato e categoria | `Intl.DateTimeFormat`, `Intl.NumberFormat`, `DOMPurify`, tipo `Movement` condiviso |
| `FilterPanel.tsx` | Input di ricerca, select del tipo e pulsante Reset | props `State` e `Dispatch<Action>`, azioni `SET_SEARCH`, `SET_TYPE`, `RESET` |
| `NotFoundPage.tsx` | Messaggio 404 | solo JSX |

### Supporto, stato e test

| File / componente | Cosa fa | Cosa usa al suo interno |
| ----------------- | ------- | ----------------------- |
| `SkeletonLoader.tsx` | Placeholder animato durante il caricamento | CSS `.skeleton-line` con animazione `shimmer` |
| `Counter.tsx` | Contatore + / - / Reset usato come esercizio e nei test | `useState`, aggiornamenti funzionali |
| `store/store.ts` | Configura lo store Redux con i reducer `auth` e `accounts` | `configureStore`, tipi `RootState` e `AppDispatch` |
| `store/hooks.ts` | Hook Redux tipizzati | `useDispatch`, `useSelector`, `TypedUseSelectorHook` |
| `store/slices/authSlice.ts` | Login simulato, logout e selettori | `createSlice`, `createAsyncThunk`, `setTimeout`, rejectWithValue |
| `store/slices/accountSlice.ts` | Stato dei conti con thunk e selettori | `createSlice`, `createAsyncThunk`, `fetch` |
| `store/theme/ThemeContext.tsx` | Tema light/dark persistente | `createContext`, `useState`, `useMemo`, `useCallback`, `useEffect`, `localStorage` |
| `hooks/useApi.ts` | Custom hook generico per le chiamate API | `fetch`, `AbortController`, `useEffect`, `useState`, `refetch` tramite contatore |
| `services/accountService.ts` | Helper di fetch per conti e movimenti | `fetch` (presente ma non usato dalle pagine, che usano `useApi`) |
| `types.ts` | Stato e reducer dei filtri delle transazioni | discriminated union `Action`, `switch` typing |
| `types/models.ts` | Interfacce condivise `User`, `Account`, `Movement` | solo tipi TypeScript |
| `test/setup.ts` | Setup dei test | `@testing-library/jest-dom/vitest` |
| `features/auth/__tests__/LoginPage.test.tsx` | Test del login con Context | Vitest, Testing Library, `userEvent`, `MemoryRouter`, mock di `fetch` |
| `shared/components/__tests__/Counter.test.tsx` | Test del contatore | Vitest, Testing Library, `userEvent` |

## Gestione dei dati

- **API mock**: `db.json` contiene `accounts` e `movements`, con un movimento di test che include HTML nelle note per verificare la sanificazione con DOMPurify.
- **Fetch**: le pagine usano il custom hook `useApi<T>(url)`, che espone `data`, `isLoading`, `error` e `refetch` e annulla la richiesta in caso di smontaggio del componente.
- **Stato globale**: Redux gestisce autenticazione (`authSlice`) e conti (`accountSlice`); il tema è gestito con Context API invece che con Redux.
- **Formattazione**: `Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })` per gli importi e `Intl.DateTimeFormat("it-IT")` per le date.
- **Sicurezza**: le note dei movimenti vengono sanificate con `DOMPurify.sanitize` prima di essere inserite con `dangerouslySetInnerHTML`.

## Tecnologie e concetti utilizzati

| Tecnologia / concetto | Dove si trova |
| --------------------- | ------------- |
| React 19, TypeScript, Vite 8 | tutto il progetto |
| React Router DOM 7 | `App.tsx`, `AppShell`, `Sidebar`, `ProtectedRoute`, `AccountCard`, `AccountDetailPage`, `LoginPage` |
| Redux Toolkit + React Redux | `store/`, `Header`, `ProtectedRoute`, `LoginPage` |
| Context API | `ThemeContext` (usato), `AuthContext` (versione alternativa) |
| React Hook Form | `LoginPage`, `TransferForm` |
| DOMPurify | `MovementRow`, `TransactionItem` |
| Hooks React (`useState`, `useEffect`, `useMemo`, `useCallback`, `useReducer`) | componenti di layout, filtri, hook `useApi` |
| `React.memo` | `TransactionItem` |
| `fetch` + `AbortController` | `useApi`, `accountService`, `accountSlice` |
| Intl API | formattazione di valute e date |
| localStorage | persistenza del tema |
| CSS (flexbox, grid, animazioni) | `index.css`, `App.css` |
| Vitest + Testing Library + jsdom | test in `features/auth/__tests__` e `shared/components/__tests__` |
| ESLint + typescript-eslint | `eslint.config.js` |

Il template Vite include anche `babel-plugin-react-compiler` tra le dipendenze, ma `vite.config.ts` attiva esplicitamente solo `@vitejs/plugin-react`.

## Perché l'AppShell è separato

`AppShell` non è un progetto o un micro-frontend separato: è un componente in `src/core/layout/AppShell.tsx`, montato come **layout route** in `App.tsx:17`. La separazione serve a:

1. mantenere header, sidebar, tema e notifiche sempre montati mentre cambia solo il contenuto di `<Outlet />`;
2. isolare l'infrastruttura trasversale (`core/`) dalle pagine di dominio (`features/`);
3. applicare il controllo di accesso una sola volta, prima del layout, tramite `ProtectedRoute`.

Il progetto ha un solo `package.json`, una sola configurazione Vite e un solo entry point: non ci sono build separate né caricamento lazy dei moduli.

## File storici / sperimentali

Per evitare confusione durante la lettura del codice:

- `src/features/auth/LoginPage.tsx` e `src/store/auth/AuthContext.tsx` sono una **versione alternativa** del login basata su Context API; la route effettiva usa `src/features/dashboard/components/LoginPage.tsx` e Redux.
- `src/store/auth/_old/AuthContext.tsx` è una versione ancora più vecchia ed è esclusa da ESLint (`eslint.config.js:9`).
- `src/shared/components/Counter.tsx`, `src/services/accountService.ts`, `src/store/slices/accountSlice.ts` e `src/_test_yourself.ts` sono esercizi/supporti didattici non collegati al flusso principale dell'app.
