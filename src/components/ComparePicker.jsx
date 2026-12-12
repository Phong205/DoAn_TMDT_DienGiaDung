import { useEffect, useState } from 'react';
import { formatPrice, FALLBACK_IMG } from '../services/productApi';

const normalize = (str = '') =>
    str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd');

// Popup tìm và chọn sản phẩm để thêm vào so sánh
function ComparePicker({ products, selectedItems, onPick, onClose }) {
  const [keyword, setKeyword] = useState('');

  // Nhấn Esc để đóng
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const category = selectedItems[0]?.category;
  const selectedIds = selectedItems.map((p) => String(p.id));
  const kw = normalize(keyword.trim());

  // Chỉ so sánh sản phẩm cùng danh mục với sản phẩm đã chọn
  const candidates = products.filter(
      (p) =>
          !selectedIds.includes(String(p.id)) &&
          (!category || p.category === category) &&
          (!kw || normalize(`${p.name} ${p.brand}`).includes(kw))
  );

  return (
      <>
        <div className="modal-backdrop fade show" style={{ zIndex: 1055 }} />
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{ zIndex: 1060 }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header gap-2">
                <input
                    type="text"
                    id="compare-search"
                    className="form-control"
                    placeholder="Tìm sản phẩm muốn so sánh"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    autoFocus
                />
                <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
              </div>
              <div className="modal-body p-0">
                {candidates.length === 0 ? (
                    <p className="text-muted text-center py-4 mb-0">
                      Không có sản phẩm phù hợp.
                    </p>
                ) : (
                    <ul className="list-group list-group-flush">
                      {candidates.map((p) => (
                          <li
                              key={p.id}
                              className="list-group-item d-flex align-items-center gap-3"
                          >
                            <img
                                src={p.image || FALLBACK_IMG}
                                alt={p.name}
                                style={{ width: 56, height: 56, objectFit: 'contain' }}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_IMG;
                                }}
                            />
                            <div className="flex-grow-1 text-start" style={{ minWidth: 0 }}>
                              <div className="fw-semibold">{p.name}</div>
                              <span className="text-danger fw-bold me-2">{formatPrice(p.price)}</span>
                              {p.originalPrice > p.price && (
                                  <small className="text-muted text-decoration-line-through">
                                    {formatPrice(p.originalPrice)}
                                  </small>
                              )}
                            </div>
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm px-3"
                                onClick={() => onPick(p)}
                            >
                              Chọn
                            </button>
                          </li>
                      ))}
                    </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
  );
}

export default ComparePicker;