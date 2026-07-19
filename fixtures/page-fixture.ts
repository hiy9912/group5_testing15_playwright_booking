import { test as base } from "@playwright/test";
import { BasePage } from "../pages/BasePage";

type PageFixtures = {
  basePage: BasePage;
};

export const test = base.extend<PageFixtures>({
  basePage: async ({ page }, use) => {
    const basePage = new BasePage(page);

    await use(basePage);
  },
});

export { expect } from "@playwright/test";
