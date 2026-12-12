import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Compare from './pages/Compare';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import Footer from "./components/Footer.jsx";
import Profile from './pages/Profile';

function ScrollToTop() {
    const { pathname, search } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [pathname, search]);

    return null;
}

function App() {
    return (
        <Router>
            <ScrollToTop />
            <div className="d-flex flex-column min-vh-100 bg-light">
                {/* Thanh điều hướng chung cho toàn website */}
                <Header />

                {/* Khu vực chứa nội dung thay đổi theo đường dẫn URL */}
                <main className="flex-fill">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/products" element={<ProductList />} />
                        <Route path="/product/:id" element={<ProductDetail />} />
                        <Route path="/compare" element={<Compare />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/checkout/success" element={<OrderSuccess />} />
                        <Route path="*" element={<NotFound />} />
                        <Route path="/profile" element={<Profile />} />
                    </Routes>
                </main>
                <Footer/>
            </div>
        </Router>
    );
}

export default App;
