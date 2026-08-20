import { expect, test } from "../../../fixtures/page-fixture";
import {
  invalidDateSearchData,
  searchData,
} from "../../../test-data/SearchAndExplore-data";

test.describe("Search - Địa điểm, Thời gian, Số khách", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://demo5.cybersoft.edu.vn/");
  });

  test("TC_SEARCH_1: Xác minh hiển thị form tìm kiếm", async ({
    searchPage,
  }) => {
    const { location, date, guest, searchButton } =
      searchPage.getFormElements();

    await expect(location).toBeVisible();
    await expect(date).toBeVisible();
    await expect(guest).toBeVisible();
    await expect(searchButton).toBeVisible();
  });

  test("TC_SEARCH_7: Xác minh chọn địa điểm hợp lệ", async ({
    searchPage,
  }) => {
    await searchPage.selectLocation(searchData.location);

    await expect(searchPage.getLocationField()).toContainText(
      searchData.location,
    );
  });

  test("TC_SEARCH_9: Xác minh chọn 'None' sau khi đã chọn địa điểm trước đó", async ({
    searchPage,
  }) => {
    await searchPage.selectLocation(searchData.location);
    await searchPage.selectNoneLocation();

    await expect(searchPage.getLocationField()).not.toContainText(
      searchData.location,
    );

    await expect(searchPage.getLocationPlaceholder()).toBeVisible();
  });

  // BUG BNB-1
  test(
    "TC_SEARCH_10: Xác minh popup Địa điểm tự đóng khi nhấn ra ngoài",
    async ({ searchPage }) => {
      await searchPage.openLocationDropdown();
      await searchPage.clickOutsideLocationPopup();

      expect(await searchPage.isLocationPopupOpen()).toBe(false);
    },
  );

  test("TC_SEARCH_13: Xác minh shortcut [Today] chọn được (enable)", async ({
    searchPage,
  }) => {
    await searchPage.selectDateShortcut("Today");

    expect(await searchPage.isShortcutDisabled("Today")).toBe(false);
  });

  // BUG BNB-2
test(
  "TC_SEARCH_16: Xác minh không thể chọn shortcut [Last Week]",
  async ({ searchPage }) => {
    const { date } = searchPage.getFormElements();

    const beforeDate = (await date.textContent())?.trim();

    await searchPage.selectDateShortcut("Last Week");

    const afterDate = (await date.textContent())?.trim();

    // Kỳ vọng: chọn Last Week không được làm thay đổi khoảng ngày
    expect(afterDate).toBe(beforeDate);
  },
);

 test(
  "TC_SEARCH_27: Xác minh IconButton [-] bị disable khi số khách = 1",
  async ({ searchPage }) => {
    const before = await searchPage.getGuestCount();

    expect(before).toBe(1);

    expect(
      await searchPage.isGuestDecreaseDisabled()
    ).toBe(true);

    const after = await searchPage.getGuestCount();

    expect(after).toBe(1);
    expect(after).toBe(before);
  },
);

  test("TC_SEARCH_31: Xác minh IconButton [+] tăng số khách thêm 1", async ({
    searchPage,
  }) => {
    const before = await searchPage.getGuestCount();

    await searchPage.increaseGuest(1);

    const after = await searchPage.getGuestCount();

    expect(after).toBe(before + 1);
  });

  // BUG BNB-4
  test(
    "TC_SEARCH_35: Xác minh IconButton [+] bị disable khi số khách đạt tối đa (10)",
    async ({ searchPage }) => {
      await searchPage.increaseGuest(9);

      expect(await searchPage.isGuestIncreaseDisabled()).toBe(true);
    },
  );

  test("TC_SEARCH_37: Xác minh tìm kiếm với đầy đủ điều kiện chuyển đúng trang kết quả", async ({
    page,
    searchPage,
  }) => {
    await searchPage.search(searchData);

    await expect(page).toHaveURL(/\/rooms/);
  });

  // BUG BNB-5
  test(
    "TC_SEARCH_38: Xác minh hiển thị lỗi khi ngày đến trùng ngày đi",
    async ({ page, searchPage }) => {
      await searchPage.search(invalidDateSearchData);

      await expect(page).not.toHaveURL(/\/rooms/);
    },
  );
});