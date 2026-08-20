import { expect, test } from "../../../fixtures/page-fixture";
import { searchData } from "../../../test-data/SearchAndExplore-data";

test.describe("Filter - Bộ lọc kết quả tìm kiếm", () => {
  /**
   * Trước mỗi testcase:
   * 1. Mở trang Home
   * 2. Thực hiện tìm kiếm với dữ liệu hợp lệ
   * 3. Chuyển sang trang danh sách phòng
   */
  test.beforeEach(async ({ page, searchPage }) => {
    await page.goto("https://demo5.cybersoft.edu.vn/");

    await searchPage.search(searchData);

    // Chờ URL chuyển sang trang danh sách phòng
    await expect(page).toHaveURL(/\/rooms/);
  });

  // ============================================================
  // TC_FILTER_44
  // ============================================================

  test(
    "TC_FILTER_44: Xác minh hiển thị đầy đủ 5 nút Filter",
    async ({ roomListPage }) => {
      const {
        accommodationType,
        price,
        instantBook,
        roomsAndBedrooms,
        more,
      } = roomListPage.getFilterButtons();

      await expect(accommodationType).toBeVisible();
      await expect(price).toBeVisible();
      await expect(instantBook).toBeVisible();
      await expect(roomsAndBedrooms).toBeVisible();
      await expect(more).toBeVisible();
    },
  );

  // ============================================================
  // TC_FILTER_45
  // ============================================================

 test(
  "TC_FILTER_45: Xác minh nhấn [Loại nơi ở] hiển thị popup lọc",
  async ({ roomListPage }) => {
    await roomListPage.clickFilterAccommodationType();

    // Popup thực tế phải xuất hiện.
    // Hiện tại website không hiển thị popup => testcase FAIL.
    await expect(
      roomListPage.getFilterAccommodationOptions(),
    ).toBeVisible();
  },
);

  // ============================================================
  // TC_FILTER_46
  // ============================================================

  test(
    "TC_FILTER_46: Xác minh nhấn [Giá] hiển thị popup lọc",
    async ({ roomListPage }) => {
      await roomListPage.clickFilterPrice();

      await expect(
        roomListPage.getFilterPricePopup(),
      ).toBeVisible();
    },
  );

  // ============================================================
  // TC_FILTER_47
  // ============================================================

  test(
    "TC_FILTER_47: Xác minh nhấn [Đặt ngay] lọc lại danh sách phòng",
    async ({ page, roomListPage }) => {
      const beforeUrl = page.url();
      const beforeCount = await roomListPage.getRoomCardCount();

      await roomListPage.clickFilterInstantBook();

      // Chờ website xử lý thao tác filter
      await page.waitForTimeout(1000);

      const afterUrl = page.url();
      const afterCount = await roomListPage.getRoomCardCount();

      /*
       * Kỳ vọng:
       * Sau khi chọn "Đặt ngay", danh sách kết quả phải thay đổi.
       *
       * Có thể thay đổi số lượng phòng hoặc URL.
       */
      expect(
        afterCount !== beforeCount || afterUrl !== beforeUrl,
      ).toBe(true);
    },
  );

  // ============================================================
  // TC_FILTER_48
  // ============================================================

test(
  "TC_FILTER_48: Xác minh nhấn [Phòng và phòng ngủ] hiển thị popup lọc",
  async ({ roomListPage }) => {
    await roomListPage.clickFilterRoomsAndBedrooms();

    // Popup thực tế phải xuất hiện.
    // Hiện tại website không hiển thị popup => testcase FAIL.
    await expect(
      roomListPage.getFilterRoomsPopup(),
    ).toBeVisible();
  },
);

  // ============================================================
  // TC_FILTER_49
  // ============================================================

  test.fail(
    "TC_FILTER_49: Xác minh nhấn [Bộ lọc khác] hiển thị popup lọc",
    async ({ roomListPage }) => {
      await roomListPage.clickFilterMore();

      await expect(
        roomListPage.getFilterMorePopup(),
      ).toBeVisible();
    },
  );
});