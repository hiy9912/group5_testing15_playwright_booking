import { expect, test } from "../../../fixtures/page-fixture";
import { searchData } from "../../../test-data/SearchAndExplore-data";

test.describe("Room List - Danh sách kết quả tìm kiếm", () => {
  // =========================================================
  // SETUP
  // =========================================================

test.beforeEach(async ({ page, searchPage }) => {
  console.log("STEP 1: mở trang");

  await page.goto("https://demo5.cybersoft.edu.vn/");

  console.log("STEP 2: đã mở trang");

  await searchPage.search(searchData);

  console.log("STEP 3: search xong");

  await expect(page).toHaveURL(/\/rooms/);

  console.log("STEP 4: đã tới /rooms");
});

  // =========================================================
  // TC_ROOM_LIST_50
  // =========================================================

  test(
    "TC_ROOM_LIST_50: Xác minh hiển thị danh sách phòng khi nhấn tìm kiếm",
    async ({ roomListPage }) => {
      // Kiểm tra dòng số lượng kết quả
      await expect(
        roomListPage.getResultCountLabel(),
      ).toBeVisible();

      // Kiểm tra có ít nhất một Room Card
      const roomCount =
        await roomListPage.getRoomCardCount();

      expect(roomCount).toBeGreaterThan(0);
    },
  );

  // =========================================================
  // TC_ROOM_LIST_51
  // =========================================================

  test(
    "TC_ROOM_LIST_51: Xác minh Room Card hiển thị đầy đủ thông tin",
    async ({ roomListPage }) => {
      const card =
        roomListPage.getRoomCardByIndex(0);

      // Room Card hiển thị
      await expect(card).toBeVisible();

      // Có hình ảnh
      await expect(
        card.locator("img").first(),
      ).toBeVisible();

      // Có tên phòng
      await expect(
        card.locator("p.truncate.text-xl"),
      ).toBeVisible();

      // Có giá
      await expect(
        card.locator("span.font-bold"),
      ).toBeVisible();
    },
  );

  // =========================================================
  // TC_ROOM_LIST_52
  // =========================================================

  test(
    "TC_ROOM_LIST_52: Xác minh toàn bộ hình ảnh Room Card tải thành công",
    async ({ roomListPage }) => {
      const broken =
        await roomListPage.getBrokenImageCount();

      // Không được có ảnh bị lỗi
      expect(broken).toBe(0);
    },
  );

  // =========================================================
  // TC_ROOM_LIST_53
  // =========================================================

  test(
    "TC_ROOM_LIST_53: Xác minh tên phòng hiển thị đầy đủ (không rỗng)",
    async ({ roomListPage }) => {
      const names =
        await roomListPage.getAllRoomNames();

      // Phải có ít nhất một tên phòng
      expect(names.length).toBeGreaterThan(0);

      // Không được có tên phòng rỗng
      for (const name of names) {
        expect(name.trim().length).toBeGreaterThan(0);
      }
    },
  );

  // =========================================================
// TC_ROOM_LIST_55
// =========================================================

test(
  "TC_ROOM_LIST_55: Xác minh giá phòng hiển thị đúng định dạng tiền tệ",
  async ({ roomListPage }) => {
    const prices = await roomListPage.getPriceTexts();

    console.log("PRICE THỰC TẾ:", prices);

    expect(prices.length).toBeGreaterThan(0);

    for (const price of prices) {
      const normalizedPrice = price
        .replace(/\s+/g, " ")
        .trim();

      console.log("PRICE SAU KHI CHUẨN HÓA:", normalizedPrice);

      expect(normalizedPrice).toMatch(
        /^\$\s*\d+(?:[.,]\d+)?(?:\s*\/\s*đêm)?$/i,
      );
    }
  },
);

  // =========================================================
  // TC_ROOM_LIST_57
  // =========================================================

  test(
    "TC_ROOM_LIST_57: Xác minh chuyển đến đúng trang chi tiết khi chọn 1 phòng",
    async ({ page, roomListPage }) => {
      // Click vào phòng đầu tiên
      await roomListPage.clickRoomCard(0);

      // Kiểm tra chuyển sang trang chi tiết phòng
      await expect(page).toHaveURL(
        /\/room-detail\//,
      );
    },
  );

  // =========================================================
  // TC_ROOM_LIST_58
  // =========================================================

test(
  "TC_ROOM_LIST_58: Xác minh không có Room Card bị trùng lặp",
  async ({ roomListPage }) => {
    const names = await roomListPage.getAllRoomNames();

    console.log("===== ROOM NAMES =====");

    names.forEach((name, index) => {
      console.log(`${index}: "${name.trim()}"`);
    });

    const hasDuplicate =
      await roomListPage.hasDuplicateRoomCards();

    console.log("HAS DUPLICATE:", hasDuplicate);

    expect(hasDuplicate).toBe(false);
  },
);

  // =========================================================
  // TC_ROOM_LIST_59
  // =========================================================

  test(
    "TC_ROOM_LIST_59: Xác minh danh sách vẫn đúng sau khi tải lại trang (F5)",
    async ({ roomListPage }) => {
      // Số lượng phòng trước reload
      const before =
        await roomListPage.getRoomCardCount();

      expect(before).toBeGreaterThan(0);

      // Reload
      await roomListPage.reloadPage();

      // Đợi Room Card đầu tiên xuất hiện
      await expect(
        roomListPage.getRoomCardByIndex(0),
      ).toBeVisible();

      // Số lượng phòng sau reload
      const after =
        await roomListPage.getRoomCardCount();

      expect(after).toBe(before);

      // Dòng kết quả vẫn hiển thị
      await expect(
        roomListPage.getResultCountLabel(),
      ).toBeVisible();
    },
  );
});