import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../features/cartSlice';
import {
  addRecentlyViewed,
  formatPrice,
  FALLBACK_IMG,
  SPEC_LABELS,
  CATEGORY_LABELS,
} from '../services/productApi';
import { useAPI } from '../hooks/useAPI';
import { useCompare } from '../hooks/useCompare';
import CompareBar from '../components/CompareBar';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: product, loading } = useAPI(`http://localhost:3000/products/${id}`, null);
  const { data: allProducts } = useAPI('http://localhost:3000/products', []);

  const [qtyState, setQtyState] = useState({ id, qty: 1 });
  const quantity = qtyState.id === id ? qtyState.qty : 1;
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('mo-ta');
  const compare = useCompare(allProducts);

  useEffect(() => {
    if (product?.id) {
      addRecentlyViewed(product.id);
    }
  }, [product]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
        <div className="container text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
    );
  }

  if (!product) {
    return (
        <div className="container text-center py-5">
          <h4>Không tìm thấy sản phẩm</h4>
          <Link to="/products" className="btn btn-primary mt-3">
            Quay lại danh sách
          </Link>
        </div>
    );
  }

  const discount =
      product.originalPrice > product.price
          ? Math.round((1 - product.price / product.originalPrice) * 100)
          : 0;
  const specs = Object.entries(product.specs || {});

  const changeQty = (delta) =>
      setQtyState({ id, qty: Math.max(1, quantity + delta) });

  const RELATED_LIMIT = 4;
  const others = allProducts.filter((p) => String(p.id) !== String(product.id));
  const sameCategory = others.filter((p) => p.category === product.category);
  const sameBrand = others.filter(
      (p) => p.category !== product.category && p.brand === product.brand
  );
  const rest = others.filter(
      (p) => p.category !== product.category && p.brand !== product.brand
  );
  const relatedProducts = [...sameCategory, ...sameBrand, ...rest].slice(0, RELATED_LIMIT);

  const addSelectedToCart = () => {
    dispatch(addToCart({ ...product, quantity }));
  };

  const handleAddToCart = () => {
    addSelectedToCart();
    setMessage(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
    setTimeout(() => setMessage(''), 2500);
  };

  const handleBuyNow = () => {
    addSelectedToCart();
    navigate('/cart');
  };

  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;

  const COMMITMENTS = [
    'Hàng chính hãng, mới 100%',
    'Bảo hành 12 tháng tại hãng',
    'Giao hàng tận nơi, kiểm tra trước khi nhận',
    'Đổi trả trong 7 ngày nếu có lỗi từ nhà sản xuất',
  ];

  return (
      <div className="container py-4 text-start">
        <nav aria-label="breadcrumb" style={{ '--bs-breadcrumb-divider': "'›'" }}>
          <ol className="breadcrumb small mb-2">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none">Trang chủ</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/products" className="text-decoration-none">Sản phẩm</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to={`/products?category=${product.category}`} className="text-decoration-none">
                {categoryLabel}
              </Link>
            </li>
            <li className="breadcrumb-item active text-truncate" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <h1 className="h4 fw-bold mb-0 me-2">{product.name}</h1>
          <span className="text-warning small">★ {product.rating ?? '—'}</span>
          <span className="text-muted small">|</span>
          <span className="small">
                    Thương hiệu: <strong>{product.brand}</strong>
                </span>
          <span className="badge text-bg-light border">{categoryLabel}</span>
          <button
              type="button"
              className={`btn btn-sm ms-auto ${compare.has(product.id) ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => compare.toggle(product)}
          >
            {compare.has(product.id) ? '✓ Đang so sánh' : '+ So sánh'}
          </button>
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

        <div className="row g-3">
          <div className="col-lg-8 d-flex flex-column gap-3">
            <div className="card shadow-sm">
              <div
                  className="card-body d-flex justify-content-center align-items-center position-relative"
                  style={{ minHeight: 380 }}
              >
                {discount > 0 && (
                    <span className="badge bg-danger position-absolute top-0 start-0 m-3">
                                    -{discount}%
                                </span>
                )}
                <img
                    src={product.image || FALLBACK_IMG}
                    alt={product.name}
                    className="img-fluid"
                    style={{ maxHeight: 360, objectFit: 'contain' }}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                />
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="h6 fw-bold mb-3">GiaDungPro cam kết</h2>
                <div className="row row-cols-1 row-cols-sm-2 g-2">
                  {COMMITMENTS.map((text) => (
                      <div className="col d-flex gap-2 small" key={text}>
                        <span className="text-primary fw-bold">✓</span>
                        <span>{text}</span>
                      </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-header bg-white">
                <ul className="nav nav-tabs card-header-tabs">
                  <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link ${activeTab === 'mo-ta' ? 'active fw-bold' : ''}`}
                        onClick={() => setActiveTab('mo-ta')}
                    >
                      Mô tả sản phẩm
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link ${activeTab === 'thong-so' ? 'active fw-bold' : ''}`}
                        onClick={() => setActiveTab('thong-so')}
                    >
                      Thông số kỹ thuật
                    </button>
                  </li>
                </ul>
              </div>
              {activeTab === 'mo-ta' ? (
                  <div className="card-body">
                    {product.description ? (
                        <p className="mb-0" style={{ lineHeight: 1.7 }}>
                          {product.description}
                        </p>
                    ) : (
                        <p className="text-muted mb-0">Chưa có mô tả cho sản phẩm này.</p>
                    )}
                  </div>
              ) : (
                  <div className="card-body p-0">
                    {specs.length === 0 ? (
                        <p className="p-3 mb-0">Chưa có thông số.</p>
                    ) : (
                        <table className="table table-striped mb-0">
                          <tbody>
                          {specs.map(([key, value]) => (
                              <tr key={key}>
                                <th className="ps-3 fw-normal text-muted" style={{ width: '40%' }}>
                                  {SPEC_LABELS[key] || key}
                                </th>
                                <td>{value}</td>
                              </tr>
                          ))}
                          </tbody>
                        </table>
                    )}
                  </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <div
                    className="rounded p-3 mb-3"
                    style={{ background: '#fff1f1', border: '1px solid #ffd0d0' }}
                >
                  <div className="fs-3 fw-bold text-danger lh-1 mb-1">
                    {formatPrice(product.price)}
                  </div>
                  {discount > 0 && (
                      <div className="small">
                                        <span className="text-muted text-decoration-line-through me-2">
                                            {formatPrice(product.originalPrice)}
                                        </span>
                        <span className="text-danger fw-semibold">-{discount}%</span>
                      </div>
                  )}
                </div>

                <div className="border rounded p-3 mb-3 small">
                  <div className="fw-bold mb-2">Ưu đãi khi mua</div>
                  <ul className="mb-0 ps-3">
                    <li>Miễn phí giao hàng nội thành</li>
                    <li>Hỗ trợ lắp đặt tại nhà (nếu sản phẩm cần lắp đặt)</li>
                    <li>Thanh toán khi nhận hàng (COD) hoặc chuyển khoản</li>
                  </ul>
                </div>

                <div className="d-flex align-items-center mb-3">
                  <span className="me-3">Số lượng:</span>
                  <div className="input-group" style={{ width: 140 }}>
                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => changeQty(-1)}
                    >
                      −
                    </button>
                    <input
                        type="text"
                        className="form-control text-center"
                        value={quantity}
                        readOnly
                    />
                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => changeQty(1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="d-grid gap-2">
                  <button className="btn btn-danger btn-lg fw-bold" onClick={handleBuyNow}>
                    Mua ngay
                  </button>
                  <button className="btn btn-outline-primary" onClick={handleAddToCart}>
                    Thêm vào giỏ hàng
                  </button>
                </div>
                {message && <div className="alert alert-success py-2 mt-3 mb-0">{message}</div>}
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
            <section className="mt-5">
              <h4 className="mb-3">Sản phẩm liên quan</h4>
              <div className="row row-cols-2 row-cols-md-4 g-3">
                {relatedProducts.map((p) => (
                    <div className="col" key={p.id}>
                      <Link
                          to={`/product/${p.id}`}
                          className="card h-100 shadow-sm text-decoration-none text-dark"
                      >
                        <img
                            src={p.image || FALLBACK_IMG}
                            alt={p.name}
                            className="card-img-top p-3"
                            style={{ height: 160, objectFit: 'contain' }}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMG;
                            }}
                        />
                        <div className="card-body pt-0">
                          <small className="text-muted">{p.brand}</small>
                          <h6 className="card-title small mb-1">{p.name}</h6>
                          <div className="text-danger fw-bold">
                            {formatPrice(p.price)}
                          </div>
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
            products={allProducts}
            onAdd={compare.add}
            onRemove={compare.remove}
            onClear={compare.clear}
        />
        {compare.items.length > 0 && <div style={{ height: 130 }} />}
      </div>
  );
}

export default ProductDetail;