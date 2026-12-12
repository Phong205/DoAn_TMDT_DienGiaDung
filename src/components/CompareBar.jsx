import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { COMPARE_LIMIT, FALLBACK_IMG } from '../services/productApi';
import ComparePicker from './ComparePicker';

// Khung chọn sản phẩm so sánh ở cuối màn hình
function CompareBar({ items, products, onAdd, onRemove, onClear }) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  if (items.length === 0) return null;

  const emptySlots = COMPARE_LIMIT - items.length;

  const goCompare = () => {
    navigate(`/compare?ids=${items.map((p) => p.id).join(',')}`);
  };

  if (collapsed) {
    return (
        <button
            type="button"
            className="btn btn-primary shadow position-fixed bottom-0 end-0 m-3"
            style={{ zIndex: 1030 }}
            onClick={() => setCollapsed(false)}
        >
          So sánh ({items.length})
        </button>
    );
  }

  return (
      <>
        <div
            className="position-fixed bottom-0 start-0 end-0 bg-white border-top shadow-lg"
            style={{ zIndex: 1030 }}
        >
          <div className="container py-3">
            <div className="row g-2 align-items-stretch">
              {items.map((p) => (
                  <div className="col-6 col-md-3" key={p.id}>
                    <div className="border rounded h-100 p-2 position-relative text-center">
                      <button
                          type="button"
                          className="btn-close position-absolute top-0 end-0 m-1"
                          style={{ fontSize: 10 }}
                          aria-label={`Bỏ ${p.name} khỏi so sánh`}
                          onClick={() => onRemove(p.id)}
                      />
                      <img
                          src={p.image || FALLBACK_IMG}
                          alt={p.name}
                          style={{ height: 48, objectFit: 'contain', maxWidth: '100%' }}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                      />
                      <div className="small mt-1 text-truncate" title={p.name}>
                        {p.name}
                      </div>
                    </div>
                  </div>
              ))}

              {Array.from({ length: emptySlots }, (_, i) => (
                  <div className="col-6 col-md-3" key={`empty-${i}`}>
                    <button
                        type="button"
                        className="btn btn-light w-100 h-100 small text-muted d-flex flex-column align-items-center justify-content-center gap-1"
                        style={{ border: '1px dashed #0d6efd', minHeight: 86 }}
                        onClick={() => setPickerOpen(true)}
                    >
                      <span
                          className="rounded-circle border border-primary text-primary d-inline-flex align-items-center justify-content-center"
                          style={{ width: 26, height: 26 }}
                      >
                        +
                      </span>
                      Chọn sản phẩm so sánh
                    </button>
                  </div>
              ))}

              <div className="col-12 col-md-3 d-flex flex-column justify-content-center gap-2">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="small">
                    Đã chọn <strong>{items.length}</strong> sản phẩm
                  </span>
                  <button
                      type="button"
                      className="btn btn-link btn-sm text-danger p-0"
                      onClick={onClear}
                  >
                    Xóa tất cả
                  </button>
                </div>
                <div className="d-flex gap-2">
                  <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm flex-fill"
                      onClick={() => setCollapsed(true)}
                  >
                    Thu gọn
                  </button>
                  <button
                      type="button"
                      className="btn btn-primary btn-sm flex-fill"
                      disabled={items.length < 2}
                      onClick={goCompare}
                  >
                    So sánh
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {pickerOpen && (
            <ComparePicker
                products={products}
                selectedItems={items}
                onPick={(p) => {
                  onAdd(p);
                  setPickerOpen(false);
                }}
                onClose={() => setPickerOpen(false)}
            />
        )}
      </>
  );
}

export default CompareBar;
