import {useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  formatPrice,
  FALLBACK_IMG,
  CATEGORY_LABELS,
  matchPrice,
  getRecentlyViewedIds,
  clearRecentlyViewed,
} from '../services/productApi';
import { useAPI } from '../hooks/useAPI';
import PriceRangeFilter from '../components/PriceRangeFilter';
import CompareBar from '../components/CompareBar';
import { useCompare } from '../hooks/useCompare';

const PAGE_SIZE = 6;

const discountPercent = (p) =>
    p.originalPrice > p.price ? (1 - p.price / p.originalPrice) * 100 : 0;

const normalizeText = (str = '') =>
    str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');

function ProductList() {
  const { data: products, loading, error } = useAPI('http://localhost:3000/products', []);

  const [priceRange, setPriceRange] = useState(null);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [sortBy, setSortBy] = useState('default');
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category');
  const urlKeyword = searchParams.get('keyword') || '';
  const [keywordState, setKeywordState] = useState({ url: urlKeyword, value: urlKeyword });
  const keyword = keywordState.url === urlKeyword ? keywordState.value : urlKeyword;
  const setKeyword = (value) => setKeywordState({ url: urlKeyword, value });
  const [page, setPage] = useState(1);
  const [recentIds, setRecentIds] = useState(getRecentlyViewedIds);
  const compare = useCompare(products);

  const [manualCategory, setManualCategory] = useState(null);
  const category = urlCategory || manualCategory || 'all';

  const brands = useMemo(
      () => [...new Set(products.map((p) => p.brand))].sort(),
      [products]
  );
  const categories = useMemo(
      () => [...new Set(products.map((p) => p.category))],
      [products]
  );

  const priceMax = useMemo(() => {
    const highest = Math.max(0, ...products.map((p) => p.price));
    return Math.max(1000000, Math.ceil(highest / 1000000) * 1000000);
  }, [products]);

  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const toggleBrand = (brand) => {
    setPage(1);
    setSelectedBrands((prev) =>
        prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setPriceRange(null);
    setSelectedBrands([]);
    setManualCategory(null);
    setSortBy('default');
    setKeyword('');
    setPage(1);
    if (urlCategory || urlKeyword) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      nextParams.delete('keyword');
      setSearchParams(nextParams);
    }
  };

  const filteredProducts = useMemo(() => {
    const kw = normalizeText(keyword.trim());
    const tokens = kw ? kw.split(/\s+/).filter(Boolean) : [];

    const result = products.filter((p) => {
      const inPrice = matchPrice(p.price, priceRange);
      const inBrand =
          selectedBrands.length === 0 || selectedBrands.includes(p.brand);
      const inCategory = category === 'all' || p.category === category;
      const haystack = normalizeText(`${p.name || ''} ${p.brand || ''} ${p.category || ''}`);
      const inKeyword = tokens.length === 0 || tokens.every((t) => haystack.includes(t));
      return inPrice && inBrand && inCategory && inKeyword;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...result].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...result].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'discount':
        return [...result].sort((a, b) => discountPercent(b) - discountPercent(a));
      default:
        return result;
    }
  }, [products, priceRange, selectedBrands, category, sortBy, keyword]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
  );

  const handleCategoryChange = (value) => {
    setManualCategory(value === 'all' ? null : value);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (value === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', value);
    }
    setSearchParams(nextParams);
  };

  const recentProducts = recentIds
      .map((rid) => products.find((p) => String(p.id) === rid))
      .filter(Boolean);

  const handleClearRecent = () => {
    clearRecentlyViewed();
    setRecentIds([]);
  };

  const goToPage = (n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
        <div className="container text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2">Đang tải sản phẩm...</p>
        </div>
    );
  }

  if (error) {
    return (
        <div className="container py-4">
          <div className="alert alert-danger">{error}</div>
        </div>
    );
  }

  return (
      <div className="container py-4">
        <div className="row text-start">
          <aside className="col-lg-3 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0">Bộ lọc</h5>
                  <button className="btn btn-link btn-sm p-0" onClick={resetFilters}>
                    Xóa lọc
                  </button>
                </div>

                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Tìm theo tên..."
                    value={keyword}
                    onChange={(e) => changeFilter(setKeyword)(e.target.value)}
                />

                <h6 className="fw-bold">Danh mục</h6>
                <select
                    className="form-select mb-3"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  <option value="all">Tất cả danh mục</option>
                  {categories.map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c] || c}
                      </option>
                  ))}
                </select>

                <PriceRangeFilter
                    max={priceMax}
                    value={priceRange}
                    onChange={changeFilter(setPriceRange)}
                />

                <h6 className="fw-bold mt-3">Thương hiệu</h6>
                {brands.map((brand) => (
                    <div className="form-check" key={brand}>
                      <input
                          className="form-check-input"
                          type="checkbox"
                          id={`brand-${brand}`}
                          checked={selectedBrands.includes(brand)}
                          onChange={() => toggleBrand(brand)}
                      />
                      <label className="form-check-label" htmlFor={`brand-${brand}`}>
                        {brand}
                      </label>
                    </div>
                ))}
              </div>
            </div>
          </aside>

          <section className="col-lg-9">
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                        <span className="text-muted">
                            Tìm thấy <strong>{filteredProducts.length}</strong> sản phẩm
                        </span>
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="sortBy" className="text-nowrap mb-0">
                  Sắp xếp:
                </label>
                <select
                    id="sortBy"
                    className="form-select form-select-sm"
                    value={sortBy}
                    onChange={(e) => changeFilter(setSortBy)(e.target.value)}
                >
                  <option value="default">Mặc định</option>
                  <option value="price-asc">Giá tăng dần</option>
                  <option value="price-desc">Giá giảm dần</option>
                  <option value="rating">Đánh giá cao</option>
                  <option value="discount">Giảm giá sốc</option>
                </select>
              </div>
            </div>

            {compare.message && (
                <div className="alert alert-warning py-2 d-flex justify-content-between align-items-center">
                  <span>{compare.message}</span>
                  <button
                      type="button"
                      className="btn-close btn-sm"
                      aria-label="Đóng"
                      onClick={() => compare.setMessage('')}
                  />
                </div>
            )}

            {filteredProducts.length === 0 ? (
                <div className="alert alert-warning">
                  Không có sản phẩm nào phù hợp với bộ lọc.
                </div>
            ) : (
                <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3">
                  {pageProducts.map((p) => {
                    const discount =
                        p.originalPrice > p.price
                            ? Math.round((1 - p.price / p.originalPrice) * 100)
                            : 0;
                    return (
                        <div className="col" key={p.id}>
                          <div className="card h-100 shadow-sm position-relative">
                            {discount > 0 && (
                                <span className="badge bg-danger position-absolute top-0 start-0 m-2">
                                                    -{discount}%
                                                </span>
                            )}
                            <Link to={`/product/${p.id}`}>
                              <img
                                  src={p.image || FALLBACK_IMG}
                                  alt={p.name}
                                  className="card-img-top p-3"
                                  style={{ height: 200, objectFit: 'contain' }}
                                  onError={(e) => {
                                    e.currentTarget.src = FALLBACK_IMG;
                                  }}
                              />
                            </Link>
                            <div className="card-body d-flex flex-column">
                              <small className="text-muted">{p.brand}</small>
                              <Link
                                  to={`/product/${p.id}`}
                                  className="text-decoration-none text-dark"
                              >
                                <h6 className="card-title">{p.name}</h6>
                              </Link>
                              <div className="mt-auto">
                                <div className="text-danger fw-bold">
                                  {formatPrice(p.price)}
                                </div>
                                {discount > 0 && (
                                    <small className="text-muted text-decoration-line-through">
                                      {formatPrice(p.originalPrice)}
                                    </small>
                                )}
                                <div className="small text-warning">
                                  ★ {p.rating ?? '—'}
                                </div>
                                <div className="form-check mt-1">
                                  <input
                                      className="form-check-input"
                                      type="checkbox"
                                      id={`compare-${p.id}`}
                                      checked={compare.has(p.id)}
                                      onChange={() => compare.toggle(p)}
                                  />
                                  <label className="form-check-label small" htmlFor={`compare-${p.id}`}>
                                    So sánh
                                  </label>
                                </div>
                                <Link
                                    to={`/product/${p.id}`}
                                    className="btn btn-outline-primary btn-sm w-100 mt-2"
                                >
                                  Xem chi tiết
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                    );
                  })}
                </div>
            )}

            {totalPages > 1 && (
                <nav className="mt-4" aria-label="Phân trang sản phẩm">
                  <ul className="pagination justify-content-center">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button
                          className="page-link"
                          onClick={() => goToPage(currentPage - 1)}
                          aria-label="Trang trước"
                      >
                        &laquo;
                      </button>
                    </li>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                        <li
                            key={n}
                            className={`page-item ${n === currentPage ? 'active' : ''}`}
                        >
                          <button className="page-link" onClick={() => goToPage(n)}>
                            {n}
                          </button>
                        </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button
                          className="page-link"
                          onClick={() => goToPage(currentPage + 1)}
                          aria-label="Trang sau"
                      >
                        &raquo;
                      </button>
                    </li>
                  </ul>
                </nav>
            )}
          </section>
        </div>

        {recentProducts.length > 0 && (
            <section className="mt-5 text-start">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Sản phẩm đã xem gần đây</h5>
                <button
                    type="button"
                    className="btn btn-link btn-sm text-danger p-0"
                    onClick={handleClearRecent}
                >
                  Xóa lịch sử
                </button>
              </div>
              <div className="row row-cols-2 row-cols-sm-4 row-cols-lg-6 g-3">
                {recentProducts.map((p) => (
                    <div className="col" key={p.id}>
                      <Link
                          to={`/product/${p.id}`}
                          className="card h-100 shadow-sm text-decoration-none text-dark"
                      >
                        <img
                            src={p.image || FALLBACK_IMG}
                            alt={p.name}
                            className="card-img-top p-2"
                            style={{ height: 110, objectFit: 'contain' }}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMG;
                            }}
                        />
                        <div className="card-body p-2">
                          <div className="small text-truncate" title={p.name}>{p.name}</div>
                          <div className="small text-danger fw-bold">{formatPrice(p.price)}</div>
                        </div>
                      </Link>
                    </div>
                ))}
              </div>
            </section>
        )}

        {/* Khung chọn sản phẩm so sánh */}
        <CompareBar
            items={compare.items}
            products={products}
            onAdd={compare.add}
            onRemove={compare.remove}
            onClear={compare.clear}
        />
        {compare.items.length > 0 && <div style={{ height: 130 }} />}
      </div>
  );
}

export default ProductList;