// Po aktualizacji strony zmienić na '10.30'
const GODZINA = "09.00";
const online = Cypress.config("baseUrl").startsWith("https");

describe("Pracownia Model", () => {
  (online ? it : it.skip)("AT-01 strona główna działa po HTTPS", () => {
    cy.visit("index.html");
    cy.location("protocol").should("eq", "https:");
    cy.contains("h1", "Warsztaty makiety kolejowej").should("be.visible");
    cy.get("#termin").should("contain", GODZINA);
  });

  it("AT-02 kontakt otwiera się bezpośrednim adresem", () => {
    cy.visit("kontakt.html");
    cy.contains("h1", "Kontakt do Pracowni Model").should("be.visible");
  });

  it("AT-03 link do kontaktu i powrót działają", () => {
    cy.visit("index.html");
    cy.get("#termin").should("contain", GODZINA);
    cy.contains("a", "Kontakt z organizatorem").click();
    cy.location("pathname").should("include", "kontakt");
    cy.contains("a", "Strona główna warsztatów").click();
    cy.contains("h1", "Warsztaty makiety kolejowej").should("be.visible");
  });

  it("AT-04 arkusz CSS się pobiera i działa", () => {
    cy.visit("index.html");
    cy.get('link[rel="stylesheet"]').then(($l) => {
      cy.request($l[0].href).its("status").should("eq", 200);
    });
    cy.get("a").should("have.css", "display", "inline-block");
  });

  it("AT-05 brak poziomego przewijania przy 375 px", () => {
    cy.viewport(375, 812);
    for (const strona of ["index.html", "kontakt.html"]) {
      cy.visit(strona);
      cy.document().should((d) => {
        expect(d.documentElement.scrollWidth).to.be.at.most(
          d.documentElement.clientWidth,
        );
      });
    }
  });

  it("AT-06 Tab i Enter obsługują link", () => {
    cy.visit("index.html");
    cy.get("body").click("topLeft");
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused()
      .should("have.text", "Kontakt z organizatorem")
      .and("have.css", "outline-style", "solid");
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.location("pathname").should("include", "kontakt");
  });
});
