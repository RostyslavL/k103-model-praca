# Zestaw 4 — Publikacja Pracowni Model

Ten folder zawiera przygotowaną końcową wersję witryny z godziną `10.30`, testy odbiorowe Cypress AT-01–AT-06 i konfigurację automatycznych raportów.

## Uwaga o stanie dowodów

Cypress nie został uruchomiony w środowisku przygotowania tej paczki. Foldery `dowody/cypress/screenshots`, `dowody/network` i `dowody/raport` są przygotowane na rzeczywiste pliki, które powstaną po uruchomieniu testów. Nie zawierają fikcyjnych zrzutów ani symulowanych wyników.

## Co zrobić z paczką

1. Rozpakować zawartość do istniejącego lokalnego klonu `k103-model-praca`, zachowując istniejący `.git` i `package-lock.json`.
2. Uruchomić `npm ci`.
3. Przed aktualizacją publicznej witryny wykonać `npm run test:online:09`.
4. Opublikować aktualizację `09.00` → `10.30` commitem `Zmiana godziny na 10.30`.
5. Po zakończeniu GitHub Pages deployment wykonać `npm run test:online:10-30`.
6. Można uruchomić testy również przez `Actions` → `Cypress acceptance tests` → `Run workflow`; wybrać oczekiwaną godzinę.
7. Zapisać zrzut DevTools Network zgodnie z `README-TESTY.md`.
8. Skopiować prawdziwy SHA commitu, raporty i zrzuty do dokumentacji.

Szczegóły znajdują się w `README-TESTY.md` oraz w rozdziale Zestaw 4 pliku `Rozwiazania_QA_QC_Zestawy_01-04_uzupelnione.md`.
