import { BasePage } from "../BasePage";

/**
 * Page Object cho trang danh sách phòng sau khi tìm kiếm.
 *
 * Trang này tập trung vào:
 * - Số lượng kết quả
 * - Danh sách phòng
 * - Thông tin phòng
 * - Giá phòng
 * - Hình ảnh
 * - Click vào phòng
 * - Các nút Filter
 *
 * Không xử lý phần đặt phòng/checkout trong Room Detail.
 */
export class RoomListPage extends BasePage {
  // =========================================================
  // KẾT QUẢ TÌM KIẾM
  // =========================================================

  /**
   * Ví dụ:
   * "Có 100 chỗ ở tại Hồ Chí Minh"
   */
  private resultCountLabel = this.page.getByText(/Có\s+\d+\s+chỗ ở tại/);

  // =========================================================
  // ROOM CARD
  // =========================================================

  /**
   * HTML thực tế của tên phòng:
   *
   * <p class="truncate text-xl">
   *   NewApt D1 - Cozy studio - NU apt...
   * </p>
   *
   * Mỗi tên phòng nằm bên trong phần thông tin
   * của một Room Card.
   *
   * Từ <p>:
   * locator("..") -> div chứa thông tin phòng
   * locator("..") -> div Room Card
   */
  private roomCards = this.page.locator('a[href^="/room-detail/"]');

  /**
   * Tất cả tên phòng.
   */
  private roomNames = this.page.locator("p.truncate.text-xl");

  /**
   * Tất cả giá phòng.
   *
   * HTML thực tế:
   *
   * <span class="font-bold">$ 28</span>
   */
  private roomPrices = this.roomCards.locator("span.font-bold");

  /**
   * Tất cả hình ảnh bên trong Room Card.
   */
  private roomCardImages = this.roomCards.locator("img");

  // =========================================================
  // FILTER
  // =========================================================

  /**
   * Các nút Filter trên trang.
   *
   * Hiện tại website có 5 button:
   * - Loại nơi ở
   * - Giá
   * - Đặt ngay
   * - Phòng và phòng ngủ
   * - Bộ lọc khác
   */

  private filterAccommodationType = this.page.getByRole("button", {
    name: "Loại nơi ở",
  });

  private filterPrice = this.page.getByRole("button", {
    name: "Giá",
  });

  private filterInstantBook = this.page.getByRole("button", {
    name: "Đặt ngay",
  });

  private filterRoomsAndBedrooms = this.page.getByRole("button", {
    name: "Phòng và phòng ngủ",
  });

  private filterMore = this.page.getByRole("button", {
    name: "Bộ lọc khác",
  });

  // =========================================================
  // RESULT COUNT
  // =========================================================

  /**
   * Trả về locator của dòng số lượng phòng.
   */
  getResultCountLabel() {
    return this.resultCountLabel;
  }

  /**
   * Lấy số lượng Room Card đang hiển thị.
   */
 async getRoomCardCount(): Promise<number> {
  await this.roomCards.first().waitFor({
    state: "visible",
    timeout: 10000,
  });

  return await this.roomCards.count();
}

  // =========================================================
  // ROOM INFORMATION
  // =========================================================

  /**
   * Lấy tên của tất cả phòng.
   */
  async getAllRoomNames(): Promise<string[]> {
    await this.roomNames.first().waitFor({
      state: "visible",
      timeout: 10000,
    });

    return await this.roomNames.allTextContents();
  }

  /**
   * Kiểm tra danh sách phòng có bị duplicate tên hay không.
   */
  async hasDuplicateRoomCards(): Promise<boolean> {
    const names = (await this.getAllRoomNames())
      .map((name) => name.trim())
      .filter((name) => name.length > 0);

    return new Set(names).size !== names.length;
  }

  /**
   * Lấy Room Card theo index.
   *
   * Ví dụ:
   * getRoomCardByIndex(0)
   * -> phòng đầu tiên
   */
  getRoomCardByIndex(index: number) {
    return this.roomCards.nth(index);
  }

  // =========================================================
  // PRICE
  // =========================================================

  /**
   * Lấy tất cả giá phòng.
   */
  async getPriceTexts(): Promise<string[]> {
    await this.roomPrices.first().waitFor({
      state: "visible",
      timeout: 10000,
    });

    return await this.roomPrices.allTextContents();
  }

  /**
   * Lấy giá của một phòng.
   */
  async getRoomPrice(index: number): Promise<string> {
    return (
      await this.getRoomCardByIndex(index).locator("span.font-bold").innerText()
    ).trim();
  }

  // =========================================================
  // IMAGE
  // =========================================================

  /**
   * Kiểm tra số lượng ảnh bị lỗi.
   *
   * naturalWidth = 0
   * => ảnh không load được.
   */
  async getBrokenImageCount(): Promise<number> {
    const count = await this.roomCardImages.count();

    let broken = 0;

    for (let i = 0; i < count; i++) {
      const naturalWidth = await this.roomCardImages
        .nth(i)
        .evaluate((img: HTMLImageElement) => img.naturalWidth);

      if (naturalWidth === 0) {
        broken++;
      }
    }

    return broken;
  }

  // =========================================================
  // ROOM CARD
  // =========================================================

  /**
   * Click vào Room Card.
   *
   * Hiện tại HTML thực tế chưa xác định chắc chắn
   * thẻ <a> bao ngoài Room Card.
   *
   * Vì vậy click vào tên phòng.
   */
  async clickRoomCard(index: number = 0) {
    await this.roomCards.nth(index).click();
  }

  /**
   * Lấy URL chi tiết phòng nếu bên trong card
   * có thẻ <a href="/room-detail/...">.
   *
   * Nếu không có thì trả về null.
   */
  async getRoomCardUrl(index: number = 0): Promise<string | null> {
    return await this.roomCards.nth(index).getAttribute("href");
  }

  // =========================================================
  // RELOAD
  // =========================================================

async reloadPage() {
  await this.page.reload({
    waitUntil: "domcontentloaded",
  });
}

  // =========================================================
  // FILTER BUTTONS
  // =========================================================

  /**
   * Trả về toàn bộ Filter button.
   */
  getFilterButtons() {
    return {
      accommodationType: this.filterAccommodationType,

      price: this.filterPrice,

      instantBook: this.filterInstantBook,

      roomsAndBedrooms: this.filterRoomsAndBedrooms,

      more: this.filterMore,
    };
  }

  /**
   * Click [Loại nơi ở].
   */
  async clickFilterAccommodationType() {
    await this.filterAccommodationType.click();
  }

  /**
   * Click [Giá].
   */
  async clickFilterPrice() {
    await this.filterPrice.click();
  }

  /**
   * Click [Đặt ngay].
   */
  async clickFilterInstantBook() {
    await this.filterInstantBook.click();
  }

  /**
   * Click [Phòng và phòng ngủ].
   */
  async clickFilterRoomsAndBedrooms() {
    await this.filterRoomsAndBedrooms.click();
  }

  /**
   * Click [Bộ lọc khác].
   */
  async clickFilterMore() {
    await this.filterMore.click();
  }

  // =========================================================
  // FILTER POPUP
  // =========================================================

  /**
   * Popup của "Loại nơi ở".
   *
   * Hiện tại website thực tế chưa hiển thị popup
   * sau khi click button.
   *
   * Giữ lại locator này để phục vụ test khi
   * chức năng popup được implement.
   */
  getFilterAccommodationOptions() {
    return this.page.getByText("Toàn bộ nhà", {
      exact: true,
    });
  }

  /**
   * Popup của "Giá".
   *
   * Hiện tại chưa có locator chính xác.
   * Giữ lại locator để dùng khi popup được implement.
   */
  getFilterPricePopup() {
    return this.page.locator("[class*='price-range'], [class*='slider']");
  }

  /**
   * Popup của "Phòng và phòng ngủ".
   */
  getFilterRoomsPopup() {
    return this.page.getByText("Số lượng phòng ngủ", {
      exact: true,
    });
  }

  /**
   * Popup của "Bộ lọc khác".
   */
  getFilterMorePopup() {
    return this.page.getByText("Tiện nghi", {
      exact: true,
    });
  }
}
