# Pracownia Model — uruchamianie testów Cypress

## Stan projektu

- `index.html` zawiera finalną godzinę `10.30`.
- `kontakt.html` zawiera stronę Kontakt.
- Obie strony używają `css/style.css`.
- Testy odbiorowe AT-01–AT-06 znajdują się w `cypress/e2e/strona.cy.js`.
- Cypress zapisuje zrzuty, raport JSON/HTML i dane żądania CSS w folderze `dowody/`.

## Instalacja (PowerShell lub terminal)

W istniejącym klonie repozytorium pozostaw oryginalny `package-lock.json` i uruchom:

```powershell
npm ci
```

Jeżeli korzystasz wyłącznie z przygotowanego ZIP-a (bez oryginalnego `package-lock.json`), użyj `npm install`, aby wygenerować lockfile.

## Test wersji opublikowanej przed zmianą

Publiczna strona została sprawdzona 28.12.2026 i wyświetlała `09.00`.

```powershell
npm run test:online:09
```

Oczekiwane: 6 testów Cypress bez błędów, o ile publikacja na GitHub Pages nadal wskazuje wersję `09.00`.

## Aktualizacja strony

Zmień w `index.html` tekst na:

```html
<p id="termin">Spotkanie w sobotę o 10.30.</p>
```

Zapisz, wykonaj commit `Zmiana godziny na 10.30` i wypchnij go na `main`. Po zakończeniu GitHub Pages deployment sprawdź adres publiczny.

## Retest wersji 10.30

```powershell
npm run test:online:10-30
```

Oczekiwane: wszystkie sześć testów przechodzi na publicznym HTTPS, a raporty zostają zapisane.

## Test lokalny

Terminal 1:

```powershell
npm start
```

Terminal 2:

```powershell
npm run test:local
```

AT-01 jest pomijany lokalnie, ponieważ lokalny serwer HTTP nie jest publicznym HTTPS. Pozostałe pięć testów sprawdza lokalny build.

## Artefakty generowane po `cypress run`

- `dowody/cypress/screenshots/` — zrzuty z testów Cypress.
- `dowody/raport/cypress-10-30.html` i `.json` — raport HTML i surowy raport JSON dla biegu z godziną 10.30.
- `dowody/network/css-request-10-30.json` — adres żądania CSS, metoda, status odpowiedzi i typ zawartości.

Nazwy plików z biegu 09.00 mają sufiks `09-00`.

## Zrzut z DevTools Network wymagany w pracy

Cypress zapisuje rzeczywistą odpowiedź na żądanie CSS do JSON i wykonuje zrzut widoku strony. Osobny zrzut panelu DevTools wykonaj w Chrome/Edge: otwórz publiczną stronę → F12 → Network → zaznacz Preserve log (opcjonalnie) → odśwież → filtr `style.css` → upewnij się, że widać `css/style.css` i status `200` albo `304` → zapisz zrzut do `dowody/network/network-devtools.png`.

Nie zastępuj rzeczywistego zrzutu Network wygenerowaną grafiką ani przykładowym statusem.


## Uruchomienie przez GitHub Actions (wariant automatyczny)

W paczce jest też workflow `.github/workflows/cypress-acceptance.yml`. Po skopiowaniu plików do repozytorium i wypchnięciu ich na `main`:

1. Otwórz zakładkę `Actions` w repozytorium.
2. Wybierz `Cypress acceptance tests`.
3. Kliknij `Run workflow`.
4. Wybierz godzinę `09.00` dla wersji początkowej albo `10.30` po wdrożeniu zmiany.
5. Po zakończeniu otwórz artefakt `zestaw-04-cypress-...` i pobierz raporty oraz zrzuty.

Workflow uruchamia sześć testów na publicznym HTTPS i zapisuje artefakt również wtedy, gdy testy zakończą się błędem. Nie uruchamia się automatycznie przy każdym pushu, aby test wersji `10.30` nie startował przed zakończeniem publikacji.
