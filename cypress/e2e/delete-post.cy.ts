import { confirmDelete, expectCount, filterBy, openDelete } from "../support/posts";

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
  filterBy("All authors");
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
  cy.reload();
  expectCount(4);
  cy.contains("article", "First light").should("not.exist");
});

it("keeps the post and offers a retry on server failure", () => {
  cy.intercept("DELETE", "/api/posts/1", { statusCode: 500 }).as("remove");
  cy.visit("/posts");
  openDelete();
  confirmDelete();
  cy.contains("The server couldn’t delete this post").should("be.visible");
  cy.contains("button", "Try again").should("be.enabled");
  cy.contains("button", "Cancel").click();
  cy.contains("article", "First light").should("be.visible");
  cy.get("@remove.all").should("have.length", 1);
});
