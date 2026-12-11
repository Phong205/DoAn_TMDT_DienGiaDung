import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

function Header() {
    useLocation();
    const navigate = useNavigate();
    const totalQuantity = useSelector((state) => state.cart.totalQuantity);

    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem('currentUser'));
        } catch {
            return null;
        }
    })();

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        navigate('/login');
    };

    return (
        <header className="sticky-top shadow-sm">
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                <div className="container">
                    <Link className="navbar-brand fw-bold fs-4 text-warning" to="/">
                        ⚡ GiaDungPro
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarNav"
                        aria-controls="navbarNav"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <Link className="nav-link" to="/">Trang Chủ</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/products">Sản Phẩm</Link>
                            </li>
                        </ul>

                        <div className="d-flex align-items-center gap-2">
                            <Link to="/cart" className="btn btn-outline-light position-relative">
                                🛒 Giỏ Hàng
                                {totalQuantity > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                        {totalQuantity}
                                    </span>
                                )}
                            </Link>

                            {user ? (
                                <div className="dropdown">
                                    <button
                                        className="btn btn-outline-warning dropdown-toggle"
                                        type="button"
                                        id="userDropdown"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                    >
                                        👤 {user.name}
                                    </button>
                                    <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                                        <li>
                                            <Link className="dropdown-item" to="/profile">
                                                Hồ sơ &amp; Đơn hàng
                                            </Link>
                                        </li>
                                        <li><hr className="dropdown-divider" /></li>
                                        <li>
                                            <button className="dropdown-item text-danger" onClick={handleLogout}>
                                                Đăng xuất
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            ) : (
                                <>
                                    <Link to="/login" className="btn btn-outline-warning">
                                        Đăng Nhập
                                    </Link>
                                    <Link to="/register" className="btn btn-warning text-dark fw-bold">
                                        Đăng Ký
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Header;