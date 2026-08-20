import { ISearchData } from "../types/SearchAndExplore";

export const LOCATIONS = [
  "Hồ Chí Minh",
  "Cần Thơ",
  "Nha Trang",
  "Hà Nội",
  "Phú Quốc",
  "Đà Nẵng",
  "Đà Lạt",
  "Phan Thiết",
];

// Hàm helper: lấy ngày trong tương lai, cách hôm nay N ngày
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export const searchData: ISearchData = {
  location: "Phú Quốc",
  checkInDate: daysFromNow(10), // luôn cách hôm nay 10 ngày
  checkOutDate: daysFromNow(16), // luôn cách hôm nay 16 ngày (6 đêm)
  guestCount: 2,
};

// TC_SEARCH_38: Ngày đến trùng ngày đi
export const invalidDateSearchData: ISearchData = {
  location: "Hồ Chí Minh",
  checkInDate: daysFromNow(20),
  checkOutDate: daysFromNow(20), // trùng ngày, luôn tương lai
  guestCount: 1,
};