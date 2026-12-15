# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — State tool for the saved-locations collection

- **Did:** Chose the state tool for the saved-locations collection with its per-item fetch lifecycle (Feature 4 + Feature 6). No code written yet.
- **Options considered:** `useState` holding `SavedLocation[]` with updater functions vs `useReducer` with an explicit action set (`add`, `remove`, `refetchStarted`, `refetchSucceeded`, `refetchFailed`). Criteria weighed: number and consistency of per-item transitions, multi-step updates keyed by `id`, whether the update logic can be unit-tested without React. Reading pointed to: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`), `docs/README.md` decision map.
- **Decision & justification:** `useState` — in the student's words: "легкий доступ и легкое изменение".
- **Concepts explained:** `useState` vs `useReducer` — where the update rules live, that both trigger re-render, `setPrev(prev => …)` vs `dispatch(action)`, and that a reducer must stay pure to be testable.
- **TODO:** Revisit the state tool if the per-item `status` transitions get tangled once refetch is wired up. Open decisions: component decomposition, Error Boundary design, testing strategy, custom-hook boundary, `useEffect` cleanup.

## 2026-12-13 — Revised: state tool for the saved-locations collection → `useReducer`

- **Did:** Revisited the previous entry before any code existed; the student changed the choice to `useReducer` and gave their own reasoning.
- **Options considered:** the same two as above — `useState` with `setLocations(prev => prev.map(…))` spread across event handlers vs `useReducer` with a pure reducer driven by `dispatch`.
- **Decision & justification:** `useReducer` — in the student's words: the collection is a nested structure; refetching one city means walking the array with `.map()`, finding the item by `id` and updating `status`, `weather` and `error` together. With `useState` that grows into bulky `setLocations(prev => prev.map(…))` updaters scattered over several handlers, and Feature 8 explicitly requires the update logic to stay pure and testable, which a reducer already is.
- **Concepts explained:** what changes when the same transition is expressed as an action + reducer; that a reducer still returns a new array via `.map()` — the gain is one place for the transitions, not less code; that the reducer must stay pure (no fetching, no `Date.now()` inside).
- **TODO:** Component decomposition still open — blocks on screen and where search text / units state live.

## 2026-12-13 — Component decomposition & data flow (plan, no code yet)

- **Did:** Agreed the block map and data flow before coding: `App` (owner of collection + current search), header with the Error Boundary test trigger, `SearchBar` (controlled city input, units selector, Search button), `WeatherCard` (hint / loading / error / success, Save button), `SavedLocations` (list + empty state), `SavedLocationItem` (per-item units, cached temp, `fetchedAt`, own loading/error, Refetch + Remove), `ErrorBoundary` fallback.
- **Options considered:** (1) units + submitted query in `App` vs inside `SearchBar`; (2) fetch owned by `App` vs by `WeatherCard` / by `SavedLocationItem`; (3) refetch driven by an effect in `App` watching `status === 'loading'` vs an effect inside the item that cleans up on unmount. Criteria: single source of truth, who reads the value, how much network mocking a component test would need, how the cleanup on unmount works.
- **Decision & justification:** units + submitted search parameters live in `App`, the draft input text may stay in `SearchBar`; fetching lives in `App`. In the student's words: `SearchBar` stays a "dumb" UI component that just calls `onSearch(city, units)`, which is easier to test, and keeping the request in `App` avoids pushing the loaded data back up through a callback when the city is saved. Refetch: chosen as an effect in `App` reacting to `status === 'loading'`, accepting that the item could own its own effect and get cleanup on unmount for free, but that would make the list item know about the API.
- **Concepts explained:** deriving screen blocks from user actions; per-item `units` must not follow the current selector; "dumb" presentational component vs owning a fetch.
- **TODO:** Guard against duplicate refetch requests (effect re-runs when the collection changes); behaviour on pressing Search twice with the same city; where `useLocalStorage` sits in this flow (Feature 5); where the Error Boundary boundary actually passes.

## 2026-12-13 — Revised: `units` state placement → local to `SearchBar`

- **Did:** Confirmed the deviation from the earlier data-flow plan: `units` stays local to `SearchBar`; `App` receives them only through `onSearch(city, units)`. The code already worked this way, so no change was needed — only the decision record was corrected.
- **Options considered:** local state in `SearchBar` vs lifted to `App` with `units` + `onUnitsChange` props. Criteria weighed: who reads the value and when, how many components write it, what happens if units are needed outside the bar, re-render cost while toggling before submit, and testability of `SearchBar` in isolation. Reading pointed to: [React — Sharing State Between Components](https://react.dev/learn/sharing-state-between-components), [Kent C. Dodds — State Colocation Will Make Your React App Faster](https://kentcdodds.com/blog/state-colocation-will-make-your-react-app-faster), `docs/hooks.md` → Basic Hooks (`useState`).
- **Decision & justification:** local to `SearchBar` — in the student's words: `App` and `WeatherCard` only need the units of the submitted request (they arrive via `onSearch`), saved cities keep their own `units` independently, and local state avoids extra `App` re-renders while toggling the select before submit.
- **Concepts explained:** the state-colocation rule of thumb (lift only when a second consumer appears); `FormEvent` is deprecated in `@types/react` 19.3 — use `SubmitEvent<HTMLFormElement>` for form submit handlers.
- **TODO:** Lift `units` to `App` if they ever need to be shown outside `SearchBar`. Next: wire `SearchBar` into `App`, update the smoke test, keep lint/format/`tsc` clean.

## 2026-12-13 — Feature 2: app shell, controlled search bar, units selector

- **Did:** Built `SearchBar` — controlled city input, units `<select>`, submit button disabled while the field is empty, trimmed input, empty input ignored. Wired it into `App`, which stores the submitted `{ city, units }` in `useState` and shows it as a temporary line until the weather card exists. Added base styles (`src/index.css`: reset + typography) and layout (`src/App.css`: container, flex search bar, card blocks).
- **Options considered:** units local to `SearchBar` vs lifted to `App` (decided in the entry above); one stylesheet vs split into base (`index.css`) and layout (`App.css`).
- **Decision & justification:** units stay local to `SearchBar` (see above); the stylesheet split is a mechanical choice — base rules for the document, layout rules for the app.
- **Concepts explained:** hooks must be called inside a component — a module-scope `useState` throws "Invalid hook call" and `react-hooks/rules-of-hooks` catches it; `FormEvent` is deprecated in these types, `SubmitEvent<HTMLFormElement>` replaces it; a CSS rule only applies when the class actually exists in the JSX; `box-sizing: border-box` and `body { margin: 0 }` as the usual base.
- **TODO:** `e.target.value as Units` is still an unchecked cast — replace with a type guard; the `disabled` prop on `SearchBar` is not passed by anyone yet.

## 2026-12-13 — `disabled` prop on `SearchBar` kept for the loading state

- **Did:** Decided what to do with the currently unused `disabled` prop.
- **Options considered:** remove it until it is actually needed (YAGNI) vs keep it and use it to block a second search while a request is in flight.
- **Decision & justification:** keep it — in the student's words: they plan to block a repeated search while loading.
- **Concepts explained:** the loading state doubling as a UI lock against double submits; why an unused prop is a code smell until a consumer exists.
- **TODO:** Pass `disabled` from `App` once Feature 3 introduces the loading state.

## 2026-12-13 — Keeping `SearchBar` under the function-length lint limit

- **Did:** Fixed the units handler wiring (`onChange={handleUnitsChange}` on the `<select>`, `onSubmit={handleSubmit}` on the form) and removed the blank separator lines inside `SearchBar`, taking the component body from 53 to 46 lines. `oxfmt` additionally fixed the indentation of the `handleUnitsChange` closing brace.
- **Options considered:** remove blank lines inside the function; split into a stateful `SearchBar` plus a small presentational fields component; raise `max-lines-per-function` in `.oxlintrc.json`. Criteria: keeping each screen readable without comments, and keeping the component testable in isolation for Feature 8.
- **Decision & justification:** removed the blank lines — in the student's choice, the smallest change that satisfies the limit while keeping a single component.
- **Concepts explained:** `max-lines-per-function` counts blank lines as well; rendering `<option>`s from the `UNITS` array with `key`; why a form-level `onChange` handler is typed `HTMLFormElement` and does not accept a `ChangeEvent<HTMLSelectElement>` (TS2322); that replacing an inline arrow with a named handler leaves nothing behind to delete.
- **TODO:** If `SearchBar` grows again (units options map, `disabled` plumbing), split the component instead of deleting more structure.

## 2026-12-13 — Units conversion and the data kept from the API

- **Did:** Settled where Celsius→Fahrenheit happens, and inspected both Open-Meteo responses to fix which fields the app keeps. Screen checked: header, city input, units select, disabled Search button, "Enter a city to see the weather" hint.
- **Options considered:** request the forecast in the target units; always store Celsius and convert when rendering; convert at save time. Criteria: one stored representation, no double conversion, one formatter reused by both cards, and the fixed `SavedLocation.tempC` field in `docs/TASK.md`.
- **Decision & justification:** store Celsius only and convert for display in a single pure helper (`formatTemp(tempC, units)`) used by `WeatherCard` and `SavedLocationItem` — in the student's words: the API already answers in °C so the response maps straight into `tempC`; requesting °F would force an °F→°C conversion on save and a °C→°F conversion again on render.
- **Concepts explained:** the fixed field name `tempC` decides the storage unit; display-time conversion keeps a single representation in state and a single function to unit-test; `current_units` in the response confirms the API's own unit.
- **TODO:** Fields kept from the API: `name`, `latitude`, `longitude`, `current.temperature_2m`, `current.weather_code`. Next decision: one composed fetch function vs two functions (geocode + forecast) composed in the effect.

## 2026-12-13 — Fetch layer split into `geocodeCity` + `fetchCurrentWeather`

- **Did:** Chose the structure of the API layer before writing it: two small functions instead of one composed `searchWeather`.
- **Options considered:** one composed `searchWeather(city, signal)` vs two functions `geocodeCity(city, signal)` and `fetchCurrentWeather(lat, lon, signal)` composed by the caller. Criteria: reuse for the per-item refetch (`SavedLocation` already stores coordinates), telling "city not found" apart from a network failure, one fetch mock per test, and where the abort signal lives.
- **Decision & justification:** two functions — in the student's words: the Feature 4 refetch can reuse `fetchCurrentWeather(lat, lon, signal)` directly with no duplicated forecast request and no extra geocoding, and splitting the steps allows testing each one with a single fetch mock and handling an empty geocoding `results` separately from a network failure.
- **Concepts explained:** the two requests form a sequential pipeline, so the abort signal has to be threaded through both steps and both must check it.
- **TODO:** Type layer — raw API response types vs clean domain types; how `response.json()` (unknown/any) becomes a domain type; how a function signals "city not found".

## 2026-12-13 — Runtime validation and result unions for the API layer

- **Did:** Chose how untyped JSON becomes a domain type, how the API layer reports failures, and sketched the type layer (raw response types + domain types + `ApiResult<T>`).
- **Options considered:** (a) `as` cast vs type guards over `unknown` at the boundary; (b) `throw` vs returning `null` vs a discriminated union over the four outcomes (ok / not-found / network / aborted).
- **Decision & justification:** type guards — in the student's words: the project forbids `any` and unsafe casts, and `fetchCurrentWeather` will be called from both search and refetch, so two 10–15 line guards are cheaper than chasing `undefined` in the UI if Open-Meteo answers with an error object. Discriminated union — in the student's words: there are at least four outcomes, the union forces the compiler to check each branch, and unlike `throw` there is no guessing inside `catch (err: unknown)` and no loss of the reason; unlike `null` the reason survives, and `aborted` is distinguished so it can be ignored instead of shown.
- **Concepts explained:** `response.json()` carries no type information at runtime; a guard narrows `unknown` so the domain type is proven, not asserted; `AbortError` is a normal outcome of a cancelled request.
- **TODO:** `Units` / `UNITS` / `isUnits` already live in `src/types.ts` — the new `src/types/weather.ts` must not redeclare `Units`; the file-vs-folder ambiguity (`src/types.ts` and `src/types/`) needs a decision; whether `WeatherResult` should carry `units` at all.

## 2026-12-14 — API layer implemented; `SearchState` as a discriminated union

- **Did:** Moved `Units` / `UNITS` / `isUnits` into `src/types/index.ts` and the weather types into `src/types/weather.ts` (old `src/types.ts` removed). Implemented `src/api/weather.ts`: `isRecord` helper (rejects arrays), `isAbortError`, `isGeoResponse` (rejects `{ error: true }`), `isForecastResponse`, `geocodeCity(city, signal)` and `fetchCurrentWeather(lat, lon, signal)` returning `ApiResult`; `response.ok` checked before `json()`, `not-found` / `invalid-response` / `network` / `aborted` distinguished, `encodeURIComponent` on the city, `fetchedAt: Date.now()`. Fixed both API endpoint URLs.
- **Options considered:** how `App` stores the current search — (1) a discriminated union on `status` (`idle | loading | success | error` with `data` / `message` only on their branches), (2) separate `useState`s for `status`, `data`, `error`. Criteria: impossible states, number of checks inside the effect, testability.
- **Decision & justification:** discriminated union — in the student's words: it guarantees at the type level that `data` exists only when `status === 'success'` and `message` only when `status === 'error'`, so "success with empty data" or a forgotten stale error after a new search cannot happen.
- **Concepts explained:** a type guard is a runtime proof narrowed for the compiler; `response.ok` must be checked before `json()`; `AbortError` is a cancellation, not a network failure; the two API endpoints live on different subdomains; URL segments must be encoded.
- **TODO:** `App` still stores only `{ city, units }` and shows a placeholder line — the effect, the four states and `WeatherCard` are next. Open: whether `WeatherResult.units` duplicates the units already passed up from `SearchBar`.

## 2026-12-14 — Shortening `App`: split inside the component file (option A)

- **Did:** Chose how to satisfy the `max-lines-per-function` limit: keep the request logic in `App.tsx`, but move `loadWeather` out of the component into a top-level helper function.
- **Options considered:** (A) top-level helper functions in `App.tsx`; (B) a custom hook `useCurrentWeather`; (C) raising `max-lines-per-function` in `.oxlintrc.json`. Criteria: how many lines remain in `App`, whether the request logic can be tested without rendering the whole app, premature abstraction, and reviewer-visible config weakening.
- **Decision & justification:** A — chosen by the student; no reason given yet. Justification still owed.
- **Concepts explained:** lint warnings also fail the course CI, so they are blockers; the difference between a helper function and a custom hook (a hook may call hooks and its name must start with `use`); `Dispatch<SetStateAction<SearchState>>` as the type of the state setter when it is passed into a helper.
- **TODO:** Implement the extraction; the success state in `App` is still a plain `… : …°C (units)` line instead of `WeatherCard`.

## 2026-12-14 — Feature 3 UI: `WeatherCard`, WMO description, formatting helpers

- **Did:** Chose the shape of the current-weather UI and the helpers behind it; the request pipeline itself is already in place (`loadWeather` at module scope, `useEffect` with `AbortController`).
- **Options considered:** `WeatherCard` props — the whole `SearchState` vs individual `data` / `message` props decided in `App`; weather-description scope — full WMO table vs main groups plus an unknown fallback; location of the formatting helpers — API layer vs component vs a `utils` module.
- **Decision & justification:** `state: SearchState` — in the student's words: the card should own the visual representation of all four states so `App` JSX does not grow, and a unit test can render `<WeatherCard state={…} />` with four state objects and check the text. Description — main WMO groups plus `'Unknown weather'`: about 25 lines of plain code, and the user always gets a meaningful text. Helpers — `src/utils/weatherFormat.ts` with `formatTemp(tempC, units)` and `getWeatherDescription(code)`, because formatting is neither network nor a component concern, is pure, reusable in `SavedLocationItem`, and testable on its own.
- **Concepts explained:** range checks over WMO codes; `Math.round((tempC * 9) / 5 + 32)` for Fahrenheit; early `return`s narrowing the union so `state.data` is reachable only in the `success` branch; `role="alert"` for errors and why a loading indicator may want `role="status"`.
- **TODO:** Implement the files and wire `<WeatherCard state={searchState} />` in `App`; review noted that WMO codes `1–3` are three different conditions (mainly clear / partly cloudy / overcast) and the generic label may be too coarse.

## 2026-12-14 — Feature 4 (1/3): reducer contract, location, id source

- **Did:** Chose the saved-locations reducer contract before writing it: full action set, separate reducer module, and the id source.
- **Options considered:** (1) minimal `add` / `remove` now vs the full `add`, `remove`, `refetchStarted`, `refetchSucceeded`, `refetchFailed` set immediately; (2) reducer in `src/state/savedLocations.ts` vs inside `App.tsx`; (3) id from `crypto.randomUUID()` vs `Date.now()` vs a module counter. Criteria: the lifecycle already fixed by Features 4 and 6, whether the reducer is importable and testable on its own, `App.tsx` size, uniqueness under rapid adds, deterministic tests.
- **Decision & justification:** full action set — in the student's words: the `loading → success/error` refetch lifecycle is already defined by Features 4 and 6, so the whole transition contract can be fixed up front for the tests. Separate file — the reducer is a pure function that can be imported and tested in isolation for Feature 8, and `App.tsx` does not grow. `crypto.randomUUID()` — built into the browser and Node 24, collisions impossible, no external counters.
- **Concepts explained:** reducer purity — `crypto.randomUUID()` and `Date.now()` must be evaluated when the action is created, not inside the reducer, otherwise the same state + action stops producing the same state and the tests cannot be deterministic.
- **TODO:** Write `src/state/savedLocations.ts` (action union + reducer); decide what `refetchFailed` does to the previously cached `weather`; then the list UI and the Save button; the refetch effect comes with Feature 6.

## 2026-12-14 — Feature 4 (2/3): saved-locations UI, Save button, duplicates

- **Did:** Decided the UI-facing rules of the saved-locations collection: what happens on a failed refetch, where the Save button lives, how duplicates are detected, and which `status` a freshly saved location gets. Proposed `SavedLocationItem` + `SavedLocations` and the `App` wiring; the reducer's `remove` case gets an existence check so an unknown id returns the same state reference.
- **Options considered:** `refetchFailed` — keep the cached `weather` next to the error vs clear it; Save button — inside `WeatherCard` (optional `onSave` + `isSaved` props) vs rendered by `App`; duplicates — allowed vs blocked by `name` vs blocked by the coordinate pair; initial `status` — `'success'` vs `'idle'`.
- **Decision & justification:** keep the cached weather — in the student's words: on a temporary network failure it is more useful to see the last known data together with an update error than to lose the data, and the next successful refresh overwrites it. Save button in `WeatherCard` — the button belongs to the success branch of the card, so the card stays unaware of the collection and only receives a boolean flag and a callback. Duplicates by coordinates — in the student's words: matching by `name` would treat London (UK) and London (Canada) as the same; the latitude/longitude pair identifies the point. Initial `status: 'success'` — the current search already holds a valid weather object, and the Feature 6 refetch effect will react only to `status === 'loading'`.
- **Concepts explained:** `crypto.randomUUID()` is generated at dispatch time (reducer stays pure); `.some()` before `.filter()` to return the same reference; `jsx-a11y/prefer-tag-over-role` also applies to `role="status"` in the list item; automatic function-length limit in `App` is about to be hit again.
- **TODO:** Apply the files — check the `savedLocations.ts` file name vs `savedLocation.ts` on disk, use `<output>` for the updating status, keep `App` under the function limit; the refetch effect is still missing, so a Refetch click would leave an item in `loading`.

## 2026-12-14 — Feature 4 (3/3): `useSavedLocations` custom hook

- **Did:** Moved the collection state and its handlers out of `App` into `src/hooks/useSavedLocations.ts` (`useReducer` + `isSaved`, `addLocation`, `refetchLocation`, `removeLocation`), so `App` is back under the 50-line function limit (42 lines). Also added the missing type re-exports to `src/types/index.ts` so `../types` exposes `SavedLocation` and `WeatherResult`.
- **Options considered:** keep the handlers as helper functions inside `App` vs extract them into a custom hook. Criteria: how much the component still has to know about the reducer, whether `App` stays under the lint limit, and whether the collection logic can be tested apart from the screen.
- **Decision & justification:** custom hook — in the student's words: the hook hides the reducer and the handlers, and `App` remains about the screen.
- **Concepts explained:** a folder import (`../types`) resolves to `index.ts`, so every type used through it must be re-exported there; `useReducer` + handlers is exactly the kind of stateful logic a custom hook is meant to own.
- **TODO:** The refetch effect still does not exist — `refetchLocation` only sets `status: 'loading'`, so the item stays "Updating..." forever. Next decision: where the effect lives and how duplicate requests are prevented.

## 2026-12-14 — Feature 4/6: refetch effect location and duplicate-request guard

- **Did:** Decided where the per-item refetch effect runs and how duplicate requests and cancellations are handled.
- **Options considered:** effect inside `useSavedLocations` vs in `App`; duplicate guard via `useRef<Set<string>>` of in-flight ids vs a derived ids dependency vs `useRef<Map<string, AbortController>>` with cancel-on-remove and cancel-on-unmount.
- **Decision & justification:** in the hook — in the student's words: the hook already owns `locations` and `dispatch`, so `App` stays thin and does not mix the search lifecycle with the collection lifecycle. `Map<string, AbortController>` — in the student's words: a controller per id prevents restarting an already in-flight request when the array updates, allows cancelling exactly the request of a city being removed without touching neighbours, and guarantees all active requests are cancelled on unmount.
- **Concepts explained:** an effect's cleanup runs before every re-run, so aborting every controller in that cleanup would kill sibling requests whenever one item finishes; cancellation on unmount belongs in a separate effect with `[]` deps; the reducer already ignores unknown ids, which protects against a response arriving for an already-removed location.
- **TODO:** Implement the effect (and keep `useSavedLocations` under the 50-line function limit); then Feature 5 `useLocalStorage` and the tests.

## 2026-12-14 — Feature 4/6: refetch engine in `useLocationsRefetch`, stale-controller guard

- **Did:** Split the network side out of `useSavedLocations` into `src/hooks/useLocationsRefetch.ts` — `controllersRef`, the effect that starts a refetch for every `loading` item without a controller, the unmount-only abort effect, and `cancelRefetch(id)`. `useSavedLocations` now only manages the collection (`isSaved`, `addLocation`, `refetchLocation`, `removeLocation`) and calls `cancelRefetch` on remove. Added the identity check `controllers.get(location.id) === controller` before deleting a controller.
- **Options considered:** extract the refetch engine into its own hook vs remove blank lines to fit the 50-line limit. Criteria: one responsibility per hook, readability, being able to describe each hook in one sentence.
- **Decision & justification:** extract the hook — in the student's words: the network engine with `controllersRef` and the effects lives in `useLocationsRefetch`, while `useSavedLocations` only manages the collection. The identity check prevents a cancelled request from deleting a newer controller for the same id.
- **Concepts explained:** why an id-keyed map needs the controller-identity check before deletion; why aborting everything on unmount belongs in a `[]`-deps effect while the per-run effect must not return such a cleanup.
- **TODO:** Commit Feature 4; Feature 5 `useLocalStorage` (what exactly is persisted and what happens to `status: 'loading'` after a reload); then Feature 7 Error Boundary and Feature 8 tests.

## 2026-12-14 — Feature 5: persistence via `useLocalStorage`

- **Did:** Decided the persistence design: a persister hook plus a separate reader, normalization on restore, and corrupt-storage handling. Implemented `src/hooks/useLocalStorage.ts` (`readFromLocalStorage<T>(key, fallback, parse)` and `useLocalStorage<T>(key, value)`), `parseSavedLocations` in `src/state/savedLocations.ts`, and wired lazy initialization + persistence into `useSavedLocations`; storage key `weather-dashboard:saved-locations`.
- **Options considered:** a classic value/setter storage hook vs a persister hook with a separate reader; persist `status`/`error` as-is vs normalize on read; corrupt data — crash vs `try/catch` + shape validation with an empty fallback.
- **Decision & justification:** persister — in the student's words: the collection is already owned by `useReducer`, and a second source of truth (a `useState` inside a storage hook) would create a synchronization problem; one owner plus an effect that mirrors the state keeps the reducer authoritative. Normalization — in the student's words: `status` and `error` describe a network request, not the city, so after a reload an old error or `loading` must not stick; on restore `error` is dropped and `status` becomes `weather ? 'success' : 'idle'`. Corrupt data — `try/catch` around `getItem` and `JSON.parse` plus a structural validator (array, and each item has `id`, `name`, `latitude`, `longitude`, `units`), else `[]`.
- **Concepts explained:** lazy reducer initialization with the third argument of `useReducer`; a persistence effect mirroring state into `localStorage`; validation at the storage boundary; the linter's `no-array-callback-reference` and `no-useless-return` rules; why a local `isUnits` duplicates the exported one.
- **TODO:** Fix the two lint warnings, remove the duplicated `isUnits`, run the checks, commit; then Feature 7 (Error Boundary) and Feature 8 (tests/coverage).

## 2026-12-14 — Feature 7: Error Boundary design

- **Did:** Decided the Error Boundary design before writing it: placement, fallback/recovery, logging, and the test trigger.
- **Options considered:** boundary around the whole `App` vs around the working area (`WeatherCard` + `SavedLocations`) vs one per section; fallback with a "Try again" button vs without; logging `error` + `info.componentStack` vs a plain message; trigger via a render-time throw vs an event-handler throw.
- **Decision & justification:** working-area boundary — in the student's words: the header and the search stay usable after a failure, and one wrapper is easy to test. Fallback — "Something went wrong", a short text and "Try again" which resets the boundary state and bumps `resetKey`/`onReset`, so the crashed component is remounted and does not immediately fail again. Logging — in `componentDidCatch`, `console.error` with `error` and `info.componentStack`; the user only sees a plain message without a stack trace. Trigger — a separate child inside the boundary whose click flips `useState` (`shouldCrash = true`) and whose next render throws `new Error(...)`.
- **Concepts explained:** only a class component can catch render errors (hooks cannot); `getDerivedStateFromError` switches to the fallback, `componentDidCatch` logs; error boundaries do not catch errors in event handlers, so the crash must happen during render; resetting the boundary alone is not enough if the crashed child still holds the "throw" flag — changing a `key` remounts the subtree.
- **TODO:** Write `ErrorBoundary` (the one class component allowed) and the trigger component, wrap the working area in `App`, verify the fallback and recovery in the browser, then run the checks and commit.

## 2026-12-14 — Feature 7 implemented: `ErrorBoundary` + `ErrorTrigger`

- **Did:** Implemented `src/components/ErrorBoundary.tsx` (class component: `getDerivedStateFromError` switches to the fallback, `componentDidCatch` logs `error` + `info.componentStack` via `console.error`, `Try again` resets `hasError` and bumps `resetKey`, children are rendered in a keyed `Fragment` so a reset remounts them), `src/components/ErrorTrigger.tsx` (click flips `shouldCrash`, the next render throws), and wrapped `WeatherCard`, `SavedLocations` and the trigger in `App` — header and search stay outside the boundary. Styles for the fallback and the trigger were added to `App.css`.
- **Options considered:** the design was decided in the previous entry (working-area boundary, fallback with `Try again`, logging in `componentDidCatch`, render-time throw); no new decisions in this implementation.
- **Decision & justification:** implemented per the logged design.
- **Concepts explained:** why `state`/`componentDidCatch`/`render` carry `override`; `getDerivedStateFromError` is static and only flips state, `componentDidCatch` is the side-effect place; a keyed `Fragment` remounts the subtree; the trigger throws before `return`, so the error happens during render where the boundary can catch it.
- **TODO:** Feature 8 — test strategy, tests for reducer/hooks/components/API, coverage thresholds; then deploy and PR.

## 2026-12-14 — Feature 8: test strategy chosen

- **Did:** Decided three things before writing tests: how the network is mocked, what is asserted, and where the test files live.
- **Options considered:** network — `vi.stubGlobal('fetch', vi.fn())` vs MSW; assertions — user-visible behavior via roles/labels/text with `userEvent` vs CSS classes, state and `dispatch` calls; location — next to the source files vs `src/__tests__/`. Criteria: extra dependencies, ability to simulate every branch (bad status, empty `results`, invalid JSON, `AbortError`), tests surviving a layout refactor, consistency with the existing `App.test.tsx`, coverage `exclude` already ignores `**/*.test.{ts,tsx}`.
- **Decision & justification:** fetch mock — in the student's words: no new dependencies and it allows simulating every branch of `geocodeCity` and `fetchCurrentWeather` (`ok: false`, empty `results`, invalid JSON, `AbortError`). Behavior — in the student's words: RTL queries by role and label (`getByRole`, `getByLabelText`, `getByText`) with `userEvent`, without binding to CSS classes or internals. Location — in the student's words: matches the existing `src/App.test.tsx`, makes a module's test easy to find, and test files are already excluded from coverage.
- **Concepts explained:** `vi.stubGlobal` replaces a global for one test and must be undone in `afterEach`; RTL prefers accessible queries by role/label; pure functions (reducer, parsers, formatters) are tested by calling them directly with no React.
- **TODO:** Write tests module by module, starting with `src/state/savedLocations.test.ts`; then API, `useLocalStorage`, components and `ErrorBoundary`; run `pnpm coverage` and meet the configured thresholds.

## 2026-12-15 — Feature 8 implemented: unit and integration tests

- **Did:** Added 63 tests across 10 files: reducer + parser helpers (`src/state/savedLocations.test.ts`), API functions with mocked `fetch` covering every outcome (`src/api/weather.test.ts`), formatting utilities (`src/utils/weatherFormat.test.ts`), `WeatherCard`, `SearchBar`, `SavedLocations`/`SavedLocationItem`, `ErrorBoundary` + `ErrorTrigger`, hooks (`useLocalStorage`, `useSavedLocations` incl. refetch success/error/cancel) and an `App` integration scenario (search → weather → Save, and city-not-found alert). Excluded the type-only `src/types/weather.ts` from the coverage report.
- **Options considered:** network mocking via `vi.stubGlobal('fetch', vi.fn())` vs MSW; assertions on user-visible behavior through roles/labels/text with `userEvent` vs CSS classes/internals; tests colocated with sources. Resolved earlier in the "test strategy chosen" entry; no new decisions here.
- **Decision & justification:** implemented per the logged strategy.
- **Concepts explained:** why a type-only file shows 0% and cannot be "covered"; `renderHook` + `act`/`waitFor` for hook lifecycle; capturing `AbortSignal` to prove cancellation; long `describe` blocks split to satisfy `max-lines-per-function`.
- **TODO:** Deploy the app and put the live link into the PR description; open the PR from `functional-components_yakovenko79` into `functional-components`; wait for green CI.

## 2026-12-15 — Deployment to GitHub Pages

- **Did:** Chose the GitHub Pages setup for delivering the task: Vite `base: './'` (relative asset paths) and a GitHub Actions workflow that builds `dist` on push to `functional-components_yakovenko79` and deploys it with `actions/deploy-pages`.
- **Options considered:** `base: '/rs-react-setup/'` vs `'./'` vs a command-conditional base; deploy via GitHub Actions vs a manually pushed `gh-pages` branch. Criteria: dev server should stay on the root path, no dependency on the repository name, no client-side routing in this task, automatic updates on push.
- **Decision & justification:** relative base + Actions deployment — deployment plumbing, not a task design decision; every option satisfies the review as long as the published page loads, and this one is the least brittle.
- **Concepts explained:** why a project-page URL on GitHub Pages needs a non-root base; Vite `base: './'` keeps dev at `/`; GitHub Pages must be enabled in repository settings with "Source: GitHub Actions"; the working branch has to be pushed under its own name (`git push -u origin functional-components_yakovenko79`), not into the task branch.
- **TODO:** Enable Pages, verify the deployed URL (search, save, reload persistence, error-boundary trigger), then open the PR and add the live link.
