import { expectCount, filterBy } from "../support/posts";

it("loads posts, filters by author and restores the full list", () => {
  cy.visit("/posts");
  expectCount(5);
  cy.contains("article", "First light").should("contain", "A morning walk.").and("contain", "Alice Johnson");
  filterBy("Bob Smith");
  expectCount(2);
  cy.get("article").each((card) => { expect(card).to.contain("Bob Smith"); });
  filterBy("All authors");
  expectCount(5);
});

it("shows an empty list for an author without posts", () => {
  cy.visit("/posts");
  filterBy("Carol Davis");
  cy.contains("No posts found").should("be.visible");
  expectCount(0);
});
