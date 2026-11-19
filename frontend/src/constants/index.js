// Danh sách 3 thành phố lớn
export const PROVINCES = [
  "Hà Nội",
  "TP. Hồ Chí Minh",
  "Đà Nẵng"
];

// Danh sách các Phường / Xã tiêu biểu theo 3 thành phố
export const DISTRICTS_BY_PROVINCE = {
  "Hà Nội": [
    "Phường Cầu Diễn",
    "Phường Dịch Vọng Hậu",
    "Phường Mai Dịch",
    "Phường Láng Thượng",
    "Phường Bách Khoa",
    "Phường Mễ Trì",
    "Phường Cổ Nhuế",
    "Phường Khương Trung",
    "Phường Kim Mã"
  ],
  "TP. Hồ Chí Minh": [
    "Phường Bến Nghé",
    "Phường Tân Định",
    "Phường Đa Kao",
    "Phường 25 Bình Thạnh",
    "Phường 14 Quận 10",
    "Phường 10 Gò Vấp",
    "Phường Thảo Điền",
    "Phường Linh Trung"
  ],
  "Đà Nẵng": [
    "Phường Hải Châu 1",
    "Phường Phước Mỹ",
    "Phường Thạch Thang",
    "Phường Hòa Cường Bắc",
    "Phường An Hải Bắc",
    "Phường Mỹ An",
    "Phường Hòa Khánh Bắc"
  ]
};

// Aliases cho Phường / Khu vực
export const WARDS_BY_PROVINCE = DISTRICTS_BY_PROVINCE;
export const ALL_WARDS = Object.values(DISTRICTS_BY_PROVINCE).flat();
export const ALL_DISTRICTS = ALL_WARDS;

// Loại phòng
export const ROOM_TYPES = ["Phòng trọ", "Studio", "Mini Apartment", "Căn hộ", "KTX"];

// Tiện ích
export const AMENITIES_LIST = [
  "WiFi", "Điều hòa", "WC riêng", "Bếp", "Máy giặt", "Tủ lạnh",
  "Bảo vệ 24/7", "Chỗ để xe", "Thang máy", "Hồ bơi", "Ban công", "Canteen"
];

// Options kèm "Tất cả" cho filter
export const PROVINCES_FILTER = ["Tất cả", ...PROVINCES];
export const ROOM_TYPES_FILTER = ["Tất cả", ...ROOM_TYPES];
