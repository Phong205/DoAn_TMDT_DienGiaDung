import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearCart } from '../features/cartSlice';
import { formatPrice } from '../services/productApi';
import { useCartPricing } from '../hooks/useCartPricing';

const emptyForm = { fullName: '', phone: '', address: '', note: '' };

function Checkout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const currentUser = (() => {
        try {
            return JSON.parse(localStorage.getItem('currentUser'));
        } catch {
            return null;
        }
    })();
    // Giỏ hàng + số tiền sau khi trừ mã giảm giá (cùng cách tính với trang Giỏ hàng)
    const {
        items,
        totalQuantity,
        subtotal,
        couponCode,
        couponResult,
        couponValid,
        couponsLoaded,
        discountAmount,
        finalAmount,
    } = useCartPricing();

    const [form, setForm] = useState({
        ...emptyForm,
        fullName: currentUser?.name || '',
    });
    const [error, setError] = useState('');
    // Cờ này ngăn trang tự quay về /cart ngay sau khi clearCart() làm giỏ rỗng
    const [submitted, setSubmitted] = useState(false);
    // Đang xử lý đặt hàng: khóa nút để không tạo trùng đơn khi bấm đúp
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false); // chặn ngay lập tức, không chờ React vẽ lại

    // Chưa đăng nhập thì chuyển về trang Đăng nhập
    if (!currentUser) {
        return (
            <Navigate
                to="/login"
                state={{
                    from: '/checkout',
                    message: 'Vui lòng đăng nhập để tiến hành đặt hàng.',
                }}
                replace
            />
        );
    }

    // Giỏ trống mà chưa đặt hàng thì quay về giỏ hàng
    if (items.length === 0 && !submitted) {
        return <Navigate to="/cart" replace />;
    }

    const onChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (submittingRef.current) return; // đã bấm rồi thì bỏ qua

        const customer = {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            note: form.note.trim(),
        };

        if (!customer.fullName || !customer.phone || !customer.address) {
            setError('Vui lòng nhập họ tên, số điện thoại và địa chỉ giao hàng.');
            return;
        }
        if (!/^0\d{9}$/.test(customer.phone)) {
            setError('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.');
            return;
        }

        const order = {
            id: Date.now(),
            userEmail: currentUser.email,
            createdAt: new Date().toISOString(),
            customer,
            items,
            totalQuantity,
            subtotal, // tạm tính trước giảm giá
            couponCode: couponValid ? couponCode : null,
            discountAmount,
            totalAmount: finalAmount, // số tiền khách phải trả
            paymentMethod: 'COD',
            status: 'Chờ xác nhận',
        };

        submittingRef.current = true;
        setIsSubmitting(true);

        // Lưu đơn hàng vào localStorage; thất bại thì báo lỗi và KHÔNG xóa giỏ
        let saved;
        try {
            const oldOrders = JSON.parse(localStorage.getItem('orders'));
            const list = Array.isArray(oldOrders) ? oldOrders : [];
            localStorage.setItem('orders', JSON.stringify([order, ...list]));
            saved = true;
        } catch {
            try {
                // Dữ liệu cũ hỏng: lưu lại chỉ riêng đơn mới
                localStorage.setItem('orders', JSON.stringify([order]));
                saved = true;
            } catch {
                saved = false; // trình duyệt không cho ghi (đầy bộ nhớ, chế độ riêng tư...)
            }
        }

        if (!saved) {
            setError('Không lưu được đơn hàng. Giỏ hàng của bạn vẫn được giữ, vui lòng thử lại.');
            submittingRef.current = false;
            setIsSubmitting(false);
            return;
        }

        setSubmitted(true);
        dispatch(clearCart()); // Xóa sạch giỏ hàng sau khi đặt thành công
        navigate('/checkout/success', { state: { orderId: order.id } });
    };

    return (
        <div className="container py-4 text-start">
            <h2 className="fw-bold mb-4">Thanh toán</h2>

            <div className="row g-4">
                {/* Form giao hàng */}
                <div className="col-lg-7">
                    <form id="checkout-form" className="card shadow-sm" onSubmit={handleSubmit} noValidate>
                        <div className="card-body">
                            <h5 className="fw-bold mb-3">Thông tin giao hàng</h5>

                            {error && <div className="alert alert-danger py-2">{error}</div>}

                            <div className="mb-3">
                                <label htmlFor="fullName" className="form-label">Họ và tên</label>
                                <input
                                    id="fullName"
                                    name="fullName"
                                    className="form-control"
                                    value={form.fullName}
                                    onChange={onChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="phone" className="form-label">Số điện thoại</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    className="form-control"
                                    value={form.phone}
                                    onChange={onChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="address" className="form-label">Địa chỉ</label>
                                <textarea
                                    id="address"
                                    name="address"
                                    className="form-control"
                                    rows={3}
                                    value={form.address}
                                    onChange={onChange}
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="note" className="form-label">Ghi chú</label>
                                <textarea
                                    id="note"
                                    name="note"
                                    className="form-control"
                                    rows={2}
                                    value={form.note}
                                    onChange={onChange}
                                />
                            </div>

                            <p className="text-muted small">
                                Phương thức thanh toán: <strong>COD (thanh toán khi nhận hàng)</strong>
                            </p>
                        </div>
                    </form>
                </div>

                {/* Tóm tắt đơn */}
                <div className="col-lg-5">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="fw-bold">Đơn hàng</h5>
                            {items.map((item) => (
                                <div
                                    key={item.id}
                                    className="d-flex justify-content-between small mb-2 gap-2"
                                >
                                    <span>{item.name} × {item.quantity}</span>
                                    <span className="text-nowrap">
                                        {formatPrice(item.price * item.quantity)}
                                    </span>
                                </div>
                            ))}
                            <hr />
                            <div className="d-flex justify-content-between small mb-2">
                                <span>Tạm tính</span>
                                <span>{formatPrice(subtotal)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="d-flex justify-content-between small mb-2 text-success">
                                    <span>Giảm giá ({couponCode})</span>
                                    <span>−{formatPrice(discountAmount)}</span>
                                </div>
                            )}
                            {couponCode && couponResult && !couponResult.valid && (
                                <div className="alert alert-warning py-2 small">
                                    Mã {couponCode} không còn áp dụng: {couponResult.message}
                                </div>
                            )}
                            <div className="d-flex justify-content-between fw-bold">
                                <span>Tổng cộng</span>
                                <span className="text-danger">{formatPrice(finalAmount)}</span>
                            </div>
                            <button
                                type="submit"
                                form="checkout-form"
                                className="btn btn-warning w-100 fw-bold text-dark mt-3"
                                disabled={isSubmitting || (Boolean(couponCode) && !couponsLoaded)}
                            >
                                {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng'}
                            </button>
                            <Link to="/cart" className="btn btn-outline-secondary w-100 mt-2">
                                Quay lại giỏ hàng
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;