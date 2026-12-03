import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../features/cartSlice';
import { formatPrice, getProducts, FALLBACK_IMG } from '../services/productApi';

const CATEGORIES = [
    { name: 'Tủ Lạnh Inverter', icon: '🧊', code: 'tu-lanh' },
    { name: 'Máy Giặt - Sấy', icon: '🌀', code: 'may-giat' },
    { name: 'Điều Hòa - Máy Lạnh', icon: '❄️', code: 'dieu-hoa' },
    { name: 'Nồi Cơm Điện', icon: '🍚', code: 'noi-com' },
    { name: 'Nồi Chiên Không Dầu', icon: '🍳', code: 'noi-chien' },
    { name: 'Quạt Điện', icon: '💨', code: 'quat' },
    { name: 'Máy Lọc Không Khí', icon: '🌬️', code: 'may-loc-khong-khi' },
    { name: 'Lò Vi Sóng & Bếp Từ', icon: '🍲', code: 'nha-bep' },
];

const QUICK_KEYWORDS = ['Tủ lạnh', 'Máy giặt', 'Nồi chiên', 'Điều hòa', 'Lọc không khí'];

const COMMITMENTS = [
    { icon: '🛡️', title: '100% Chính Hãng', desc: 'Cam kết nguồn gốc rõ ràng, tem phiếu bảo hành đầy đủ.' },
    { icon: '💳', title: 'Trả Góp 0%', desc: 'Hỗ trợ trả góp linh hoạt, duyệt nhanh nhiều thiết bị.' },
    { icon: '🚚', title: 'Giao & Lắp Đặt', desc: 'Giao hàng tận nơi, hỗ trợ lắp đặt và hướng dẫn tại nhà.' },
    { icon: '🔄', title: 'Đổi Trả 7 Ngày', desc: 'Đổi mới nhanh chóng nếu sản phẩm lỗi từ nhà sản xuất.' },
];

const normalizeText = (str = '') =>
    str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');

function Home() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [topPeriod, setTopPeriod] = useState('1m');
    const [addedId, setAddedId] = useState(null);
    const [quickKeyword, setQuickKeyword] = useState('');

    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch((err) => {
                console.error('Lỗi khi tải sản phẩm:', err);
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredProducts = useMemo(() => {
        if (!selectedCategory) {
            return products;
        }
        return products.filter((item) => item.category === selectedCategory);
    }, [products, selectedCategory]);

    const searchSuggestions = useMemo(() => {
        const kw = normalizeText(quickKeyword.trim());
        if (!kw) return [];

        const tokens = kw.split(/\s+/).filter(Boolean);
        return products
            .filter((p) => {
                const haystack = normalizeText(
                    `${p.name || ''} ${p.brand || ''} ${p.category || ''}`
                );
                return tokens.every((t) => haystack.includes(t));
            })
            .slice(0, 6);
    }, [products, quickKeyword]);

    const topSellingProducts = useMemo(() => {
        const factor = topPeriod === '1m' ? 1 : topPeriod === '3m' ? 3 : 11;
        return [...products]
            .map((item, idx) => {
                const baseSold = item.sold ?? Math.max(25, (item.rating ? Math.round(item.rating * 30) : 110) - idx * 7);
                return {
                    ...item,
                    soldCount: Math.round(baseSold * factor),
                };
            })
            .sort((a, b) => b.soldCount - a.soldCount)
            .slice(0, 5);
    }, [products, topPeriod]);

    const handleQuickAdd = (product) => {
        dispatch(addToCart({ ...product, quantity: 1 }));
        setAddedId(product.id);
        setTimeout(() => {
            setAddedId((prev) => (prev === product.id ? null : prev));
        }, 1500);
    };

    const handleQuickSearch = (e) => {
        e.preventDefault();
        const trimmed = quickKeyword.trim();
        if (!trimmed) {
            navigate('/products');
            return;
        }
        navigate(`/products?keyword=${encodeURIComponent(trimmed)}`);
    };

    return (
        <div className="container py-4">
            <section className="mb-4 p-3 p-md-4 rounded-3 bg-white border shadow-sm">
                <form onSubmit={handleQuickSearch} className="row g-2 align-items-center">
                    <div className="col-md-8 position-relative">
                        <div className="input-group">
                            <span className="input-group-text bg-white">🔍</span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm nhanh tủ lạnh, máy giặt, nồi chiên không dầu..."
                                value={quickKeyword}
                                onChange={(e) => setQuickKeyword(e.target.value)}
                            />
                            {quickKeyword && (
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setQuickKeyword('')}
                                >
                                    Xóa
                                </button>
                            )}
                        </div>

                        {quickKeyword.trim().length > 0 && (
                            <div
                                className="list-group position-absolute start-0 end-0 mt-1 shadow bg-white rounded-3 overflow-hidden"
                                style={{ zIndex: 1050 }}
                            >
                                {searchSuggestions.length > 0 ? (
                                    <>
                                        {searchSuggestions.map((item) => (
                                            <Link
                                                key={item.id}
                                                to={`/product/${item.id}`}
                                                className="list-group-item list-group-item-action d-flex align-items-center justify-content-between gap-2 py-2"
                                            >
                                                <div className="d-flex align-items-center gap-2 min-w-0">
                                                    <img
                                                        src={item.image || FALLBACK_IMG}
                                                        alt={item.name}
                                                        style={{ width: 38, height: 38, objectFit: 'contain' }}
                                                        className="border rounded p-1 bg-white flex-shrink-0"
                                                        onError={(e) => {
                                                            e.currentTarget.src = FALLBACK_IMG;
                                                        }}
                                                    />
                                                    <div className="text-truncate">
                                                        <div className="small fw-semibold text-truncate">{item.name}</div>
                                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                            {item.brand || 'Chính hãng'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="small fw-bold text-danger text-nowrap">
                                                    {formatPrice(item.price)}
                                                </span>
                                            </Link>
                                        ))}
                                        <button
                                            type="submit"
                                            className="list-group-item list-group-item-action text-center small fw-semibold text-primary bg-light"
                                        >
                                            Xem tất cả kết quả cho &ldquo;{quickKeyword.trim()}&rdquo;
                                        </button>
                                    </>
                                ) : (
                                    <div className="list-group-item small text-muted py-3 text-center">
                                        Không tìm thấy sản phẩm phù hợp với &ldquo;{quickKeyword.trim()}&rdquo;.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="col-md-4 d-grid">
                        <button type="submit" className="btn btn-warning fw-bold text-dark">
                            Tìm Kiếm Sản Phẩm
                        </button>
                    </div>
                </form>
                <div className="d-flex flex-wrap align-items-center gap-2 mt-2 small">
                    <span className="text-muted">Gợi ý nhanh:</span>
                    {QUICK_KEYWORDS.map((kw) => (
                        <button
                            key={kw}
                            type="button"
                            className="btn btn-sm btn-light border rounded-pill py-0 px-2"
                            onClick={() => navigate(`/products?keyword=${encodeURIComponent(kw)}`)}
                        >
                            {kw}
                        </button>
                    ))}
                </div>
            </section>

            <div className="row g-3 mb-5">
                <div className="col-lg-8">
                    <div id="homeBannerCarousel" className="carousel slide rounded-3 overflow-hidden shadow-sm h-100" data-bs-ride="carousel">
                        <div className="carousel-inner h-100">
                            <div className="carousel-item active bg-dark text-white p-5 h-100">
                                <span className="badge bg-warning text-dark mb-2">SIÊU SALE GIA DỤNG</span>
                                <h1 className="display-6 fw-bold text-warning">Siêu Thị Điện Gia Dụng Pro</h1>
                                <p className="fs-6 text-light opacity-75">
                                    Cung cấp các thiết bị gia dụng thông minh, chính hãng, hiện đại cho ngôi nhà của bạn với mức giá ưu đãi nhất.
                                </p>
                                <Link to="/products" className="btn btn-warning fw-bold text-dark">
                                    Khám Phá Sản Phẩm Ngay
                                </Link>
                            </div>
                            <div className="carousel-item bg-primary text-white p-5 h-100">
                                <span className="badge bg-light text-dark mb-2">TRẢ GÓP 0% LÃI SUẤT</span>
                                <h2 className="fw-bold">Nâng Cấp Không Gian Sống Tiện Nghi</h2>
                                <p className="fs-6 text-light opacity-75">
                                    Giao lắp tận nơi, bảo hành chính hãng, nhiều chương trình ưu đãi cho tủ lạnh, máy giặt và điều hòa.
                                </p>
                                <Link to="/products" className="btn btn-light fw-bold text-dark">
                                    Xem Tất Cả Ưu Đãi
                                </Link>
                            </div>
                        </div>
                        <button className="carousel-control-prev" type="button" data-bs-target="#homeBannerCarousel" data-bs-slide="prev">
                            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                            <span className="visually-hidden">Previous</span>
                        </button>
                        <button className="carousel-control-next" type="button" data-bs-target="#homeBannerCarousel" data-bs-slide="next">
                            <span className="carousel-control-next-icon" aria-hidden="true"></span>
                            <span className="visually-hidden">Next</span>
                        </button>
                    </div>
                </div>

                <div className="col-lg-4 d-flex flex-column gap-3">
                    <div className="p-4 rounded-3 bg-warning text-dark shadow-sm flex-fill d-flex flex-column justify-content-between">
                        <div>
                            <span className="badge bg-dark text-warning mb-2">HOT DEAL NHÀ BẾP</span>
                            <h5 className="fw-bold">Nồi Cơm &amp; Nồi Chiên Không Dầu</h5>
                            <p className="small mb-2">Thiết kế hiện đại, nấu ăn nhanh gọn cho gia đình.</p>
                        </div>
                        <Link to="/products" className="btn btn-dark btn-sm align-self-start">
                            Xem ngay
                        </Link>
                    </div>
                    <div className="p-4 rounded-3 bg-danger text-white shadow-sm flex-fill d-flex flex-column justify-content-between">
                        <div>
                            <span className="badge bg-light text-danger mb-2">ƯU ĐÃI ĐIỆN LẠNH</span>
                            <h5 className="fw-bold">Tủ Lạnh – Máy Giặt – Điều Hòa</h5>
                            <p className="small mb-2">Vận hành êm ái, tiết kiệm điện năng tối ưu.</p>
                        </div>
                        <Link to="/products" className="btn btn-light btn-sm text-danger fw-bold align-self-start">
                            Khám phá
                        </Link>
                    </div>
                </div>
            </div>

            <section className="mb-5">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                        <h2 className="fw-bold mb-1">Danh Mục Thiết Bị Điện</h2>
                        <p className="text-muted small mb-0">Lựa chọn các thiết bị phù hợp cho không gian sống</p>
                    </div>
                    {selectedCategory && (
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setSelectedCategory('')}
                        >
                            Bỏ lọc danh mục
                        </button>
                    )}
                </div>

                <div className="row row-cols-2 row-cols-md-4 row-cols-lg-8 g-2 text-center">
                    {CATEGORIES.map((cat) => (
                        <div className="col" key={cat.code}>
                            <Link
                                to={`/products?category=${cat.code}`}
                                className="d-block text-decoration-none w-100 h-100 p-3 rounded-3 border bg-white text-dark shadow-sm"
                            >
                                <div className="fs-3 mb-1">{cat.icon}</div>
                                <div className="small lh-sm">{cat.name}</div>
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mb-5 bg-white p-4 rounded-3 shadow-sm">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
                    <h2 className="fw-bold mb-0">Top Sản Phẩm Bán Nhiều Nhất</h2>
                    <div className="btn-group" role="group" aria-label="Khoảng thời gian bán chạy">
                        <button
                            type="button"
                            className={`btn btn-sm ${topPeriod === '1m' ? 'btn-dark' : 'btn-outline-dark'}`}
                            onClick={() => setTopPeriod('1m')}
                        >
                            1 Tháng
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${topPeriod === '3m' ? 'btn-dark' : 'btn-outline-dark'}`}
                            onClick={() => setTopPeriod('3m')}
                        >
                            3 Tháng
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${topPeriod === '1y' ? 'btn-dark' : 'btn-outline-dark'}`}
                            onClick={() => setTopPeriod('1y')}
                        >
                            1 Năm
                        </button>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                        <tr>
                            <th style={{ width: '70px' }}>Hạng</th>
                            <th>Sản phẩm</th>
                            <th>Thương hiệu</th>
                            <th>Giá bán</th>
                            <th className="text-end">Đã bán</th>
                            <th className="text-end">Chi tiết</th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="text-center py-4">
                                    <div className="spinner-border spinner-border-sm text-warning me-2" role="status"></div>
                                    Đang tải bảng xếp hạng...
                                </td>
                            </tr>
                        ) : topSellingProducts.length > 0 ? (
                            topSellingProducts.map((item, index) => (
                                <tr key={item.id}>
                                    <td>
                                        <span className={`badge ${index < 3 ? 'bg-danger' : 'bg-secondary'}`}>
                                            #{index + 1}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="d-flex align-items-center gap-2">
                                            <img
                                                src={item.image || FALLBACK_IMG}
                                                alt={item.name}
                                                style={{ width: '42px', height: '42px', objectFit: 'contain' }}
                                                className="rounded border p-1 bg-white"
                                                onError={(e) => {
                                                    e.currentTarget.src = FALLBACK_IMG;
                                                }}
                                            />
                                            <span className="fw-semibold">{item.name}</span>
                                        </div>
                                    </td>
                                    <td>{item.brand || 'Chính hãng'}</td>
                                    <td className="text-danger fw-bold">{formatPrice(item.price)}</td>
                                    <td className="text-end fw-bold text-success">{item.soldCount} máy</td>
                                    <td className="text-end">
                                        <Link to={`/product/${item.id}`} className="btn btn-sm btn-outline-dark">
                                            Xem
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center text-muted py-4">
                                    Chưa có dữ liệu sản phẩm.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="mb-5">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="fw-bold mb-0">Sản Phẩm Nổi Bật</h2>
                    <Link
                        to={selectedCategory ? `/products?category=${selectedCategory}` : '/products'}
                        className="btn btn-sm btn-outline-dark"
                    >
                        Xem tất cả
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-warning" role="status">
                            <span className="visually-hidden">Đang tải...</span>
                        </div>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="alert alert-light border text-center">
                        Chưa có sản phẩm nào thuộc danh mục này.
                    </div>
                ) : (
                    <div className="row">
                        {filteredProducts.slice(0, 4).map((product) => (
                            <div className="col-md-3 mb-4" key={product.id}>
                                <div className="card h-100 shadow-sm border-0">
                                    <img
                                        src={product.image || FALLBACK_IMG}
                                        className="card-img-top p-3"
                                        alt={product.name}
                                        style={{ height: '200px', objectFit: 'contain' }}
                                        onError={(e) => {
                                            e.currentTarget.src = FALLBACK_IMG;
                                        }}
                                    />
                                    <div className="card-body d-flex flex-column">
                                        <h5 className="card-title fs-6 fw-bold">{product.name}</h5>
                                        <p className="text-danger fw-bold fs-5 mt-auto mb-2">
                                            {formatPrice(product.price)}
                                        </p>
                                        <div className="d-grid gap-1">
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${
                                                    addedId === product.id ? 'btn-success' : 'btn-warning text-dark fw-semibold'
                                                }`}
                                                onClick={() => handleQuickAdd(product)}
                                            >
                                                {addedId === product.id ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}
                                            </button>
                                            <Link to={`/product/${product.id}`} className="btn btn-outline-dark btn-sm">
                                                Xem Chi Tiết
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="mb-2">
                <div className="row g-3">
                    {COMMITMENTS.map((item) => (
                        <div className="col-6 col-lg-3" key={item.title}>
                            <div className="p-3 h-100 rounded-3 bg-white border shadow-sm">
                                <div className="fs-4 mb-2">{item.icon}</div>
                                <h6 className="fw-bold mb-1">{item.title}</h6>
                                <p className="small text-muted mb-0">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default Home;