const API_URL = 'http://localhost:3000/products';

export async function getProducts() {
  const res = await fetch(API_URL);
  if (!res.ok) {
    throw new Error('Không lấy được danh sách sản phẩm từ API.');
  }
  return await res.json();
}

export async function getProductById(id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) {
    throw new Error('Không lấy được thông tin sản phẩm từ API.');
  }
  return await res.json();
}

export const formatPrice = (n) =>
    Number(n).toLocaleString('vi-VN') + ' ₫';

// Ảnh dự phòng khi link ảnh bị lỗi
export const FALLBACK_IMG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="100%" height="100%" fill="#f1f3f5"/><text x="50%" y="50%" font-family="sans-serif" font-size="18" fill="#adb5bd" text-anchor="middle" dominant-baseline="middle">Chưa có ảnh</text></svg>'
    );

// Tên hiển thị cho các thông số kỹ thuật
export const SPEC_LABELS = {
  loai: 'Loại sản phẩm',
  dungTich: 'Dung tích',
  congSuat: 'Công suất',
  kichThuoc: 'Kích thước',
  trongLuong: 'Trọng lượng',
  congNghe: 'Công nghệ',
  baoHanh: 'Bảo hành',
  xuatXu: 'Xuất xứ',
  dieuKhien: 'Điều khiển',
  thuongHieu: 'Thương hiệu',
  nuocThuongHieu: 'Thương hiệu của',
};

export const CATEGORY_LABELS = {
  'tu-lanh': 'Tủ lạnh',
  'noi-com': 'Nồi cơm điện',
  'may-giat': 'Máy giặt',
  'dieu-hoa': 'Điều hòa',
  'noi-chien': 'Nồi chiên không dầu',
  'quat': 'Quạt điện',
  'may-loc-khong-khi': 'Máy lọc không khí',
  'nha-bep': 'Lò vi sóng & Bếp từ',
};

export const PRICE_PRESETS = [
  { value: 'u2', label: 'Dưới 2 triệu', min: 0, max: 2000000 },
  { value: '2-5', label: 'Từ 2 - 5 triệu', min: 2000000, max: 5000000 },
  { value: '5-10', label: 'Từ 5 - 10 triệu', min: 5000000, max: 10000000 },
  { value: 'o10', label: 'Trên 10 triệu', min: 10000000, max: Infinity },
];

export function matchPrice(price, filter) {
  if (!filter) return true;
  if (filter.presets) {
    return filter.presets.some((v) => {
      const r = PRICE_PRESETS.find((x) => x.value === v);
      return r && price >= r.min && price < r.max;
    });
  }
  return price >= filter.min && price <= filter.max;
}

// Sản phẩm đã xem gần đây
const RECENT_KEY = 'recentlyViewed';
const RECENT_LIMIT = 8;

// Lấy danh sách id đã xem, mới nhất đứng đầu
export function getRecentlyViewedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

// Ghi nhận vừa xem 1 sản phẩm
export function addRecentlyViewed(id) {
  const key = String(id);
  const ids = [key, ...getRecentlyViewedIds().filter((x) => x !== key)];
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, RECENT_LIMIT)));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

export function clearRecentlyViewed() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}
// Danh sách sản phẩm đang chọn để so sánh
const COMPARE_KEY = 'compareList';
export const COMPARE_LIMIT = 3;

export function getCompareIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(COMPARE_KEY));
    return Array.isArray(ids) ? ids.map(String).slice(0, COMPARE_LIMIT) : [];
  } catch {
    return [];
  }
}

export function saveCompareIds(ids) {
  try {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}
