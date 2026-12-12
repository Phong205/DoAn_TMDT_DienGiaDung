import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../features/cartSlice';
import {
  formatPrice,
  FALLBACK_IMG,
  SPEC_LABELS,
  COMPARE_LIMIT,
} from '../services/productApi';
import { useAPI } from '../hooks/useAPI';
import { useCompare } from '../hooks/useCompare';
import ComparePicker from '../components/ComparePicker';

const discountText = (p) =>
    p.originalPrice > p.price
        ? `-${Math.round((1 - p.price / p.originalPrice) * 100)}%`
        : '—';

function Compare() {
  const dispatch = useDispatch();
  const { data: products, loading, error } = useAPI('http://localhost:3000/products', []);
  const [searchParams, setSearchParams] = useSearchParams();
  const [urlIds] = useState(() => {
    const raw = searchParams.get('ids');
    return raw ? raw.split(',').filter(Boolean).slice(0, COMPARE_LIMIT) : null;
  });
  const compare = useCompare(products, urlIds);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [message, setMessage] = useState('');

  // Cập nhật lại đường dẫn mỗi khi thêm / bỏ sản phẩm
  const syncUrl = (ids) => {
    setSearchParams(ids.length ? { ids: ids.join(',') } : {}, { replace: true });
  };

  const handleRemove = (id) => syncUrl(compare.remove(id));
  const handleAdd = (p) => {
    syncUrl(compare.add(p));
    setPickerOpen(false);
  };

  const handleAddToCart = (p) => {
    dispatch(addToCart({ ...p, quantity: 1 }));
    setMessage(`Đã thêm "${p.name}" vào giỏ hàng!`);
    setTimeout(() => setMessage(''), 2500);
  };

  if (loading) {
    return (
        <div className="container text-center py-5">
          <div className="spinner-border text-primary" role="status" />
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

  const items = compare.items;
  const canAddMore = items.length < COMPARE_LIMIT;

  // Gom tất cả thông số của các sản phẩm, theo thứ tự trong SPEC_LABELS
  const specKeys = [
    ...Object.keys(SPEC_LABELS),
    ...items.flatMap((p) => Object.keys(p.specs || {})),
  ].filter(
      (key, i, arr) =>
          key !== 'thuongHieu' &&
          arr.indexOf(key) === i &&
          items.some((p) => p.specs?.[key])
  );

  const rows = [
    {
      label: 'Giảm giá',
      render: (p) => discountText(p),
    },
    {
      label: 'Đánh giá',
      render: (p) => (
          <>
            <span className="text-warning">★</span> {p.rating ?? '—'}
          </>
      ),
    },
    {
      label: 'Thương hiệu',
      render: (p) => p.brand,
    },
    ...specKeys.map((key) => ({
      label: SPEC_LABELS[key] || key,
      render: (p) => p.specs?.[key] || '—',
    })),
  ];

  const columnCount = items.length + (canAddMore ? 1 : 0);

  return (
      <div className="container py-4 text-start">
        <h1 className="h4 fw-bold mb-3">So sánh sản phẩm</h1>

        {message && <div className="alert alert-success py-2">{message}</div>}
        {compare.message && <div className="alert alert-warning py-2">{compare.message}</div>}

        {items.length === 0 ? (
            <div className="card shadow-sm">
              <div className="card-body text-center py-5">
                <p className="mb-3">Chưa có sản phẩm nào để so sánh.</p>
                <button
                    type="button"
                    className="btn btn-primary me-2"
                    onClick={() => setPickerOpen(true)}
                >
                  Chọn sản phẩm
                </button>
                <Link to="/products" className="btn btn-outline-primary">
                  Về trang sản phẩm
                </Link>
              </div>
            </div>
        ) : (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table
                    className="table table-bordered align-middle mb-0"
                    style={{ tableLayout: 'fixed', minWidth: 160 + columnCount * 220 }}
                >
                  <thead>
                  <tr>
                    <th className="bg-light" style={{ width: 160 }} />
                    {items.map((p) => (
                        <th key={p.id} className="text-center fw-normal position-relative align-top">
                          <button
                              type="button"
                              className="btn-close position-absolute top-0 end-0 m-2"
                              aria-label={`Bỏ ${p.name} khỏi so sánh`}
                              onClick={() => handleRemove(p.id)}
                          />
                          <Link to={`/product/${p.id}`}>
                            <img
                                src={p.image || FALLBACK_IMG}
                                alt={p.name}
                                style={{ height: 140, objectFit: 'contain', maxWidth: '100%' }}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_IMG;
                                }}
                            />
                          </Link>
                          <Link
                              to={`/product/${p.id}`}
                              className="fw-semibold mt-2 text-dark text-decoration-none"
                              title={p.name}
                              style={{
                                // sản phẩm không bị lệch khi so sánh
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                lineHeight: 1.5,
                                height: '3em',
                              }}
                          >
                            {p.name}
                          </Link>
                          <div className="text-danger fw-bold mt-1">{formatPrice(p.price)}</div>
                          <button
                              type="button"
                              className="btn btn-primary btn-sm w-100 mt-2"
                              onClick={() => handleAddToCart(p)}
                          >
                            Thêm vào giỏ hàng
                          </button>
                        </th>
                    ))}
                    {canAddMore && (
                        <th className="text-center fw-normal align-top">
                          <button
                              type="button"
                              className="btn btn-light w-100 text-muted d-flex flex-column align-items-center justify-content-center gap-2"
                              style={{ border: '1px dashed #0d6efd', minHeight: 220 }}
                              onClick={() => setPickerOpen(true)}
                          >
                            <span
                                className="rounded-circle border border-primary text-primary d-inline-flex align-items-center justify-content-center fs-5"
                                style={{ width: 40, height: 40 }}
                            >
                              +
                            </span>
                            Thêm sản phẩm
                          </button>
                        </th>
                    )}
                  </tr>
                  </thead>
                  <tbody>
                  {rows.map((row) => (
                      <tr key={row.label}>
                        <th className="bg-light small">{row.label}</th>
                        {items.map((p) => (
                            <td key={p.id}>{row.render(p)}</td>
                        ))}
                        {canAddMore && <td />}
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>
            </div>
        )}

        {pickerOpen && (
            <ComparePicker
                products={products}
                selectedItems={items}
                onPick={handleAdd}
                onClose={() => setPickerOpen(false)}
            />
        )}
      </div>
  );
}

export default Compare;
