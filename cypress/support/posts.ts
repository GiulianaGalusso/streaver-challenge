export function filterBy(name: string) {
  cy.get('[role="combobox"]').click();
  cy.contains('[role="option"]', name).click();
}

export function expectCount(count: number) {
  cy.contains('[role="status"]', `${count} posts`).should("be.visible");
  cy.get("article").should("have.length", count);
}

export function openDelete() {
  cy.get('button[aria-label="Delete post: First light"]').click();
  cy.get('[role="alertdialog"]').should("be.visible").and("contain", "First light");
}

export function confirmDelete() {
  cy.contains('[role="alertdialog"] button', "Delete post").click();
}
