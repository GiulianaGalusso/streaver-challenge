import { confirmDelete, expectCount, filterBy, openDelete, setOnline } from "../support/posts";

it("cancels without sending a DELETE", () => {
  cy.intercept("DELETE", "/api/posts/*").as("remove");
  cy.visit("/posts");
  openDelete();
  cy.contains("button", "Cancel").click();
  cy.get('[role="alertdialog"]').should("not.exist");
  expectCount(5);
  cy.get("@remove.all").should("have.length", 0);
});

it("persists a deletion and updates both cached lists", () => {
  cy.intercept("DELETE", "/api/posts/1").as("remove");
  cy.visit("/posts");
  expectCount(5);
  filterBy("Alice Johnson");
  expectCount(3);
  openDelete();
  confirmDelete();
  cy.wait("@remove").its("response.statusCode").should("eq", 204);
  expectCount(2);
  cy.contains("article", "First light").should("not.exist");
  setOnline(false);
  cy.contains("You’re offline.").should("be.visible");
  cy.intercept("GET", "/api/posts").as("allPosts");
  filterBy("All authors");
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
  cy.get("@allPosts.all").should("have.length", 0);
  setOnline(true);
  cy.wait("@allPosts");
  cy.reload();
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
});

it("checks the list after a 500 without retrying the deletion", () => {
  cy.intercept("DELETE", "/api/posts/1", { statusCode: 500 }).as("remove");
  cy.visit("/posts");
  openDelete();
  cy.intercept("GET", "/api/posts").as("refresh");
  confirmDelete();
  cy.contains("We couldn’t confirm deletion").should("be.visible");
  cy.wait("@refresh");
  cy.contains("button", "Refresh posts").click();
  cy.contains("article", "First light").should("be.visible");
  cy.get("@remove.all").should("have.length", 1);
});

it("reconciles a 502 received after the server committed the deletion", () => {
  cy.visit("/posts");
  openDelete();
  cy.intercept("DELETE", "/api/posts/1", (req) => {
    req.continue((res) => {
      expect(res.statusCode).to.equal(204);
      res.send({ statusCode: 502 });
    });
  }).as("remove");
  confirmDelete();
  cy.contains("We couldn’t confirm deletion").should("be.visible");
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
  cy.get("@remove.all").should("have.length", 1);
});

it("returns focus to a visible heading after deleting below the fold", () => {
  cy.viewport(390, 600);
  cy.visit("/posts");
  cy.get('button[aria-label="Delete post: Night train"]').scrollIntoView().click();
  confirmDelete();
  cy.get("h1").should("have.focus").and((heading) => {
    const rect = heading[0].getBoundingClientRect();
    expect(rect.top).to.be.at.least(0);
    expect(rect.bottom).to.be.at.most(600);
  });
});
