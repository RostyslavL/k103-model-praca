
const GODZINA = String(Cypress.expose("godzina") || "10.30");

const baseUrl = Cypress.config("baseUrl");
const online = Boolean(
  baseUrl && new URL(baseUrl).protocol === "https:"
);

const suffix = GODZINA.replace(".", "-");

describe("Pracownia Model — odbiór publikacji", () => {
  // AT-01: kontrola publicznej witryny HTTPS.
  (online ? it : it.skip)("AT-01 strona główna po HTTPS", () => {
    cy.visit("index.html");

    cy.location("protocol").should("eq", "https:");

    cy.contains("h1", "Warsztaty makiety kolejowej")
      .should("be.visible");

    cy.get("#termin").should("contain", GODZINA);

    cy.screenshot(
      `AT-01-strona-glowna-HTTPS-${suffix}`,
      { capture: "viewport", overwrite: true }
    );
  });

  // AT-02: bezpośredni dostęp do strony kontaktowej.
  it("AT-02 Kontakt działa pod bezpośrednim adresem", () => {
    cy.visit("kontakt.html");

    cy.contains("h1", "Kontakt do Pracowni Model")
      .should("be.visible");

    cy.contains("p", "Organizator: Pracownia Model.")
      .should("be.visible");

    cy.screenshot(
      `AT-02-kontakt-direct-${suffix}`,
      { capture: "viewport", overwrite: true }
    );
  });

  // AT-03: nawigacja między stronami.
  it("AT-03 link do Kontaktu i powrót działają", () => {
    cy.visit("index.html");

    cy.get("#termin").should("contain", GODZINA);

    cy.contains("a", "Kontakt z organizatorem")
      .should("have.attr", "href", "kontakt.html")
      .click();

    cy.location("pathname")
      .should("include", "kontakt.html");

    cy.contains("h1", "Kontakt do Pracowni Model")
      .should("be.visible");

    cy.contains("a", "Strona główna warsztatów")
      .should("have.attr", "href", "index.html")
      .click();

    cy.location("pathname")
      .should("match", /\/$|\/index\.html$/);

    cy.contains("h1", "Warsztaty makiety kolejowej")
      .should("be.visible");

    cy.get("#termin").should("contain", GODZINA);

    cy.screenshot(
      `AT-03-nawigacja-powrot-${suffix}`,
      { capture: "viewport", overwrite: true }
    );
  });

  // AT-04: pobieranie i zastosowanie CSS.
  it("AT-04 arkusz CSS pobiera się i wpływa na wygląd", () => {
    cy.visit("index.html");

    cy.get('link[rel="stylesheet"]')
      .should("have.attr", "href", "css/style.css")
      .then(($link) => {
        const requestUrl = new URL(
          $link.attr("href"),
          Cypress.config("baseUrl")
        ).toString();

        cy.request({
          url: requestUrl,
          failOnStatusCode: false
        }).then((response) => {
          expect([200, 304]).to.include(response.status);

          cy.task("saveNetworkEvidence", {
            expectedHour: GODZINA,
            pageUrl: Cypress.config("baseUrl"),
            requestUrl,
            method: "GET",
            statusCode: response.status,
            contentType:
              response.headers["content-type"] || null,
            responseBytes:
              typeof response.body === "string"
                ? response.body.length
                : JSON.stringify(response.body).length,
            capturedAt: new Date().toISOString()
          });
        });
      });

    cy.get("a")
      .should("have.css", "display", "inline-block");

    cy.screenshot(
      `AT-04-CSS-zaladowany-${suffix}`,
      { capture: "viewport", overwrite: true }
    );
  });

  // AT-05: responsywność dla urządzenia mobilnego.
  it("AT-05 obie strony mieszczą się przy szerokości 375 px", () => {
    cy.viewport(375, 812);

    for (const page of ["index.html", "kontakt.html"]) {
      cy.visit(page);

      cy.document().should((document) => {
        expect(
          document.documentElement.scrollWidth
        ).to.be.at.most(
          document.documentElement.clientWidth
        );
      });

      cy.screenshot(
        `AT-05-${page.replace(".html", "")}-375px-${suffix}`,
        {
          capture: "viewport",
          overwrite: true
        }
      );
    }
  });

  // AT-06: dostępność nawigacji z klawiatury.
  it("AT-06 Tab i Enter obsługują link do Kontaktu", () => {
    cy.visit("index.html");

    cy.get("body").click("topLeft");

    cy.press(Cypress.Keyboard.Keys.TAB);

    cy.focused()
      .should("have.attr", "href", "kontakt.html")
      .and("have.text", "Kontakt z organizatorem")
      .and("have.css", "outline-style", "solid")
      .and("have.css", "outline-width", "3px");

    cy.screenshot(
      `AT-06-fokus-klawiatury-${suffix}`,
      { capture: "viewport", overwrite: true }
    );

    cy.press(Cypress.Keyboard.Keys.ENTER);

    cy.location("pathname")
      .should("include", "kontakt.html");

    cy.contains("h1", "Kontakt do Pracowni Model")
      .should("be.visible");
  });
});
