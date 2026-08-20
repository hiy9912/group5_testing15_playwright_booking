import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { ISearchData } from "../../types/SearchAndExplore";

export class SearchPage extends BasePage {
  // ============================================================
  // Search form
  // ============================================================

  private locationField: Locator;
  private locationPlaceholder: Locator;
  private dateField: Locator;
  private guestField: Locator;
  private searchButton: Locator;

  // ============================================================
  // Location
  // ============================================================

  private locationPopup: Locator;

  // ============================================================
  // Date
  // ============================================================

  private datePopup: Locator;
  private previousMonthButton: Locator;
  private nextMonthButton: Locator;

  // ============================================================
  // Guest
  // ============================================================

  private guestPopup: Locator;
  private guestCountLabel: Locator;
  private guestDecreaseButton: Locator;
  private guestIncreaseButton: Locator;

  constructor(page: Page) {
    super(page);

    // ============================================================
    // Search form
    // ============================================================

    /*
     * HTML thực tế:
     *
     * <div class="... cursor-pointer">
     *   <p>Địa điểm</p>
     *   <p>Bạn sắp đi đâu?</p>
     * </div>
     *
     * Tìm div cursor-pointer chứa text "Địa điểm".
     */
    this.locationField = page
      .locator("div.cursor-pointer")
      .filter({
        has: page.getByText("Địa điểm", {
          exact: true,
        }),
      })
      .first();

    /*
     * Placeholder:
     * "Bạn sắp đi đâu?"
     */
    this.locationPlaceholder = page.getByText("Bạn sắp đi đâu?", {
      exact: true,
    });

    /*
     * HTML thực tế của ô ngày:
     *
     * <div class="col-span-4 ... cursor-pointer ...">
     *   <p>20/08/2026 – 27/08/2026</p>
     * </div>
     *
     * Không hard-code ngày vì ngày trên website có thể thay đổi.
     */
    this.dateField = page
      .locator("div.cursor-pointer")
      .filter({
        hasText: /\d{2}\/\d{2}\/\d{4}\s*[–-]\s*\d{2}\/\d{2}\/\d{4}/,
      })
      .first();

    /*
     * Ô "Thêm khách"
     */
    this.guestField = page.getByText("Thêm khách", {
      exact: true,
    });

    /*
     * HTML thực tế của icon tìm kiếm:
     *
     * <span role="img" aria-label="search">
     */
    this.searchButton = page.getByRole("img", {
      name: "search",
    });

    // ============================================================
    // Location popup
    // ============================================================

    this.locationPopup = page
      .getByRole("heading", {
        name: "Tìm kiếm địa điểm",
        exact: true,
      })
      .locator("..");
    // ============================================================
    // Date picker
    // ============================================================

    /*
     * Website sử dụng react-date-range.
     */
    this.datePopup = page.locator(".rdrDateRangePickerWrapper");

    this.previousMonthButton = this.datePopup.locator(".rdrPprevButton");

    this.nextMonthButton = this.datePopup.locator(".rdrNextButton");

    // ============================================================
    // Guest popup
    // ============================================================

    /*
     * Popup thực tế:
     *
     * Khách
     *   -
     *   1
     *   +
     */
    this.guestPopup = page
      .getByText("Khách", {
        exact: true,
      })
      .locator("..");

    /*
     * Lấy số lượng khách.
     */
    this.guestCountLabel = this.guestPopup
      .locator("div")
      .filter({
        hasText: /^\d+$/,
      })
      .last();

    /*
     * Nút "-" là button đầu tiên.
     */
    this.guestDecreaseButton = this.guestPopup.getByRole("button").first();

    /*
     * Nút "+" là button cuối cùng.
     */
    this.guestIncreaseButton = this.guestPopup.getByRole("button").last();
  }

  // ============================================================
  // Search form
  // ============================================================

  getFormElements() {
    return {
      location: this.locationField,
      date: this.dateField,
      guest: this.guestField,
      searchButton: this.searchButton,
    };
  }

  getLocationField() {
    return this.locationField;
  }

  getLocationPlaceholder() {
    return this.locationPlaceholder;
  }

  // ============================================================
  // Location
  // ============================================================

  async openLocationDropdown() {
    await this.click(this.locationField);
  }

  async selectLocation(location: string) {
    await this.openLocationDropdown();

    await this.click(
      this.locationPopup.getByText(location, {
        exact: true,
      }),
    );
  }

  async selectNoneLocation() {
    await this.openLocationDropdown();

    await this.click(
      this.page.getByText("None", {
        exact: true,
      }),
    );
  }

  async isLocationPopupOpen(): Promise<boolean> {
    return await this.locationPopup.isVisible();
  }

  async clickOutsideLocationPopup() {
    await this.page.mouse.click(5, 5);
  }

  // ============================================================
  // Date
  // ============================================================

  async openDatePicker() {
    await this.click(this.dateField);
  }

  async isDatePopupOpen(): Promise<boolean> {
    return await this.datePopup.isVisible();
  }

  async clickOutsideDatePopup() {
    await this.page.mouse.click(5, 5);
  }

  // ============================================================
  // Date shortcut
  // ============================================================

  async selectDateShortcut(
    shortcut:
      | "Today"
      | "Yesterday"
      | "This Week"
      | "Last Week"
      | "This Month"
      | "Last Month",
  ) {
    await this.openDatePicker();

    await this.click(
      this.datePopup.getByText(shortcut, {
        exact: true,
      }),
    );
  }

  async isShortcutDisabled(
    shortcut:
      | "Today"
      | "Yesterday"
      | "This Week"
      | "Last Week"
      | "This Month"
      | "Last Month",
  ): Promise<boolean> {
    const shortcutLocator = this.datePopup.getByText(shortcut, {
      exact: true,
    });

    const className = (await shortcutLocator.getAttribute("class")) || "";

    return (
      className.includes("disable") ||
      (await shortcutLocator.isDisabled().catch(() => false))
    );
  }

  // ============================================================
  // Select specific date
  // ============================================================

  private async selectDay(date: Date) {
  const monthName = date.toLocaleString("en-US", {
    month: "short",
  });

  const year = date.getFullYear();

  const monthText = `${monthName} ${year}`;

  // Tìm đúng tháng cần chọn
  let month = this.datePopup
    .locator(".rdrMonth")
    .filter({
      has: this.page
        .locator(".rdrMonthName")
        .getByText(monthText, {
          exact: true,
        }),
    })
    .first();

  // Nếu tháng chưa xuất hiện thì chuyển tháng tiếp theo
  while (!(await month.isVisible())) {
    await this.nextMonthButton.click();

    month = this.datePopup
      .locator(".rdrMonth")
      .filter({
        has: this.page
          .locator(".rdrMonthName")
          .getByText(monthText, {
            exact: true,
          }),
      })
      .first();
  }

  // Tìm đúng ngày
  // Không lấy:
  // - ngày disabled
  // - ngày passive của tháng kế bên
  const day = month
    .locator(
      `.rdrDay:not(.rdrDayDisabled):not(.rdrDayPassive)`,
    )
    .filter({
      has: this.page
        .locator(".rdrDayNumber")
        .getByText(String(date.getDate()), {
          exact: true,
        }),
    })
    .first();

  // Đảm bảo ngày tồn tại
  await expect(day).toBeVisible({
    timeout: 10000,
  });

  // Website có header/navbar che lên vùng ngày,
  // nên dùng force để Playwright thực hiện click
  // trực tiếp vào ngày đã xác định.
  await day.click({
    force: true,
  });
}

  // ============================================================
  // Select date range
  // ============================================================

  async selectDateRange(checkInDate: Date, checkOutDate: Date) {
    await this.openDatePicker();

    await this.selectDay(checkInDate);

    await this.selectDay(checkOutDate);
  }

  // ============================================================
  // Guest
  // ============================================================

  async openGuestBox() {
    await this.click(this.guestField);
  }

  async increaseGuest(times: number = 1) {
    await this.openGuestBox();

    for (let i = 0; i < times; i++) {
      await this.click(this.guestIncreaseButton);
    }
  }

  async decreaseGuest(times: number = 1) {
    await this.openGuestBox();

    for (let i = 0; i < times; i++) {
      await this.click(this.guestDecreaseButton);
    }
  }

  async getGuestCount(): Promise<number> {
    await this.openGuestBox();

    const text = await this.guestCountLabel.textContent();

    return Number((text || "0").trim());
  }

  async isGuestDecreaseDisabled(): Promise<boolean> {
    await this.openGuestBox();

    return await this.guestDecreaseButton.isDisabled();
  }

  async isGuestIncreaseDisabled(): Promise<boolean> {
    await this.openGuestBox();

    return await this.guestIncreaseButton.isDisabled();
  }

  // ============================================================
  // Search
  // ============================================================

  async clickSearch() {
    await this.click(this.searchButton);
  }

  async search(data: ISearchData) {
    // Chọn địa điểm
    await this.selectLocation(data.location);

    // Chọn ngày nhận phòng và trả phòng
    await this.selectDateRange(data.checkInDate, data.checkOutDate);

    // Lấy số khách hiện tại
    const currentGuestCount = await this.getGuestCount();

    // Tăng số khách nếu cần
    if (data.guestCount > currentGuestCount) {
      await this.increaseGuest(data.guestCount - currentGuestCount);
    }

    // Giảm số khách nếu cần
    else if (data.guestCount < currentGuestCount) {
      await this.decreaseGuest(currentGuestCount - data.guestCount);
    }

    // Click tìm kiếm
    await this.clickSearch();
  }
}
