import { confirmDelete, expectCount, openDelete } from "../support/posts";

function setOnline(online: boolean) {
  cy.window().then((win) => {
    Object.defineProperty(win.navigator, "onLine", { configurable: true, value: online });
    win.dispatchEvent(new win.Event(online ? "online" : "offline"));
  });
}

it("stops after two retries and recovers on manual retry", () => {
  cy.intercept({ method: "GET", url: "/api/posts", times: 3 }, { statusCode: 503 }).as("failed");
  cy.visit("/posts");
  cy.contains("Unable to load posts", { timeout: 10000 }).should("be.visible");
  cy.get("@failed.all").should("have.length", 3);
  cy.contains("button", "Try again").click();
  expectCount(5);
});

it("keeps cached results when a refresh fails", () => {
  cy.visit("/posts");
  expectCount(5);
  cy.intercept("GET", "/api/posts", { statusCode: 500 });
  setOnline(false);
  cy.contains("You’re offline.").should("be.visible");
  setOnline(true);
  cy.contains("Couldn’t refresh posts", { timeout: 10000 }).should("be.visible");
  expectCount(5);
  cy.contains("article", "First light").should("be.visible");
});

it("blocks deletion offline and fetches fresh data on reconnect", () => {
  cy.visit("/posts");
  expectCount(5);
  setOnline(false);
  cy.contains("You’re offline.").should("be.visible");
  cy.get('button[aria-label^="Delete post:"]').should("have.length", 5).each((button) => {
    expect(button.prop("disabled")).to.equal(true);
  });
  cy.intercept("GET", "/api/posts").as("refresh");
  setOnline(true);
  cy.wait("@refresh").its("response.statusCode").should("eq", 200);
  cy.contains("You’re offline.").should("not.exist");
  cy.get('button[aria-label="Delete post: First light"]').should("be.enabled");
});

it("reconciles a committed deletion after a lost response without replaying it", () => {
  cy.visit("/posts");
  expectCount(5);
  openDelete();
  cy.intercept("DELETE", "/api/posts/1").as("remove");
  // Drop the response after the real commit, without triggering browser transport retries.
  cy.window().then((win) => {
    const fetch = win.fetch.bind(win);
    cy.stub(win, "fetch").callsFake(async (input: RequestInfo | URL, init?: RequestInit) => {
      const response = await fetch(input, init);
      if (init?.method === "DELETE" && response.status === 204) {
        throw new TypeError("Response lost");
      }
      return response;
    });
  });
  cy.intercept("GET", "/api/posts").as("refresh");
  confirmDelete();
  cy.wait("@remove").its("response.statusCode").should("eq", 204);
  cy.contains("We couldn’t confirm deletion").should("be.visible");
  cy.wait("@refresh");
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
  cy.get("@remove.all").should("have.length", 1);
});
