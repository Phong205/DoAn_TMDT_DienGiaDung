import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { formatPrice, FALLBACK_IMG } from '../services/productApi';

const loadOrders = () => {
    try {
        const list = JSON.parse(localStorage.getItem('orders'));
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
};

function Profile() {
    const user = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem('currentUser'));
        } catch {
            return null;
        }
    }, []);

    const [allOrders, setAllOrders] = useState(loadOrders);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const orders = allOrders.filter((o) => o.userEmail === user.email);
    const initial = (user.name || 'U').trim().charAt(0).toUpperCase();

    const handleCancelOrder = (orderId) => {
        if (!window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;

        const updated = allOrders.map((order) =>
            order.id === orderId ? { ...order, status: 'Đã hủy' } : order
        );
        setAllOrders(updated);
        try {
            localStorage.setItem('orders', JSON.stringify(updated));
        } catch {
            // Bỏ qua nếu trình duyệt chặn localStorage
        }
    };

    return (
        <div className="container py-4 text-start">
            <h2 className="fw-bold mb-4">Tài khoản của tôi</h2>

            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm border-0">
                        <div className="card-body text-center p-4">
                            <div
                                className="rounded-circle bg-warning text-dark fw-bold d-inline-flex align-items-center justify-content-center mb-3"
                                style={{ width: 72, height: 72, fontSize: 28 }}
                            >
                                {initial}
                            </div>
                            <h5 className="fw-bold mb-1">{user.name}</h5>
                            <p className="text-muted small mb-3">{user.email}</p>
                            <div className="border-top pt-3 d-flex justify-content-around small">
                                <div>
                                    <div className="fw-bold fs-5">{orders.length}</div>
                                    <div className="text-muted">Đơn hàng</div>
                                </div>
                                <div>
                                    <div className="fw-bold fs-5 text-success">Thành viên</div>
                                    <div className="text-muted">Hạng tài khoản</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4 className="fw-bold mb-0">Lịch sử đơn hàng ({orders.length})</h4>
                        <Link to="/products" className="btn btn-sm btn-outline-dark">
                            Mua thêm sản phẩm
                        </Link>
                    </div>

                    {orders.length === 0 ? (
                        <div className="card shadow-sm border-0 text-center py-5">
                            <div className="card-body">
                                <p className="text-muted mb-3">Bạn chưa có đơn hàng nào.</p>
                                <Link to="/products" className="btn btn-warning fw-bold text-dark">
                                    Khám phá sản phẩm
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="d-flex flex-column gap-3">
                            {orders.map((order) => {
                                const status = order.status || 'Chờ xác nhận';
                                const isCancelled = status === 'Đã hủy';

                                return (
                                    <div className="card shadow-sm border-0" key={order.id}>
                                        <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                                            <div>
                                                <span className="fw-bold">Đơn hàng #{order.id}</span>
                                                <span className="text-muted small ms-2">
                                                    {new Date(order.createdAt).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                            <span
                                                className={`badge ${
                                                    isCancelled ? 'bg-secondary' : 'bg-warning text-dark'
                                                }`}
                                            >
                                                {status}
                                            </span>
                                        </div>

                                        <div className="card-body">
                                            <div className="small text-muted mb-3">
                                                <div>
                                                    Người nhận: <strong className="text-dark">{order.customer?.fullName}</strong> — {order.customer?.phone}
                                                </div>
                                                <div>Địa chỉ: {order.customer?.address}</div>
                                                {order.customer?.note && <div>Ghi chú: {order.customer.note}</div>}
                                            </div>

                                            <div className="d-flex flex-column gap-2 mb-3">
                                                {order.items?.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2"
                                                    >
                                                        <div className="d-flex align-items-center gap-2 min-w-0">
                                                            <img
                                                                src={item.image || FALLBACK_IMG}
                                                                alt={item.name}
                                                                width={48}
                                                                height={48}
                                                                style={{ objectFit: 'contain' }}
                                                                className="border rounded p-1 bg-white flex-shrink-0"
                                                                onError={(e) => {
                                                                    e.currentTarget.src = FALLBACK_IMG;
                                                                }}
                                                            />
                                                            <div className="text-truncate">
                                                                <Link
                                                                    to={`/product/${item.id}`}
                                                                    className="text-decoration-none text-dark fw-semibold small"
                                                                >
                                                                    {item.name}
                                                                </Link>
                                                                <div className="text-muted small">
                                                                    {formatPrice(item.price)} × {item.quantity}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className="fw-semibold small text-nowrap">
                                                            {formatPrice(item.price * item.quantity)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="d-flex flex-wrap justify-content-between align-items-end gap-2">
                                                <div>
                                                    {status === 'Chờ xác nhận' && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => handleCancelOrder(order.id)}
                                                        >
                                                            Hủy đơn hàng
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="d-flex flex-column align-items-end small">
                                                    {order.discountAmount > 0 && (
                                                        <>
                                                            <div className="text-muted">
                                                                Tạm tính: {formatPrice(order.subtotal)}
                                                            </div>
                                                            <div className="text-success">
                                                                Giảm giá ({order.couponCode}): −{formatPrice(order.discountAmount)}
                                                            </div>
                                                        </>
                                                    )}
                                                    <div className="fs-6 fw-bold mt-1">
                                                        Tổng cộng:{' '}
                                                        <span className="text-danger">{formatPrice(order.totalAmount)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Profile;