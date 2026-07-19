import { BasePage } from "../BasePage";

export class LoginPage extends BasePage {
  private emailInput = this.page.locator('input[type="email"]');
}
