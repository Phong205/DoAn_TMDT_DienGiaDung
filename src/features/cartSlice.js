import {createSlice} from '@reduxjs/toolkit';

const readJSON = (key, fallback) => {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
};

const loadItems = () => {
    const items = readJSON('cartItems', [])
    return Array.isArray(items) ? items : [];
};

const toCode = (value) => {
    const code = typeof value === 'string' ? value : value?.code;
    return typeof code === 'string' ? code.trim().toUpperCase() : '';
};

const startItems = loadItems();

const initialState = {
    items: startItems,
    totalQuantity: startItems.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount: startItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    couponCode: toCode(readJSON('cartCoupon', '')),
};

const recalc = (state) => {
    state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
    state.totalAmount = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const saveCartToLocalStorage = (state) => {
    localStorage.setItem('cartItems', JSON.stringify(state.items));
    localStorage.setItem('totalQuantity', JSON.stringify(state.totalQuantity));
    localStorage.setItem('totalAmount', JSON.stringify(state.totalAmount));
    if (state.couponCode) {
        localStorage.setItem('cartCoupon', JSON.stringify(state.couponCode));
    } else {
        localStorage.removeItem('cartCoupon');
    }
};

export const cartSlice = createSlice({
    name: 'cart', initialState, reducers: {
        addToCart: (state, action) => {
            const newItem = action.payload;
            const qty = Math.max(1, Number(newItem.quantity) || 1);
            const existingItem = state.items.find((item) => String(item.id) === String(newItem.id),);

            if (!existingItem) {
                state.items.push({
                    id: newItem.id,
                    name: newItem.name,
                    price: newItem.price,
                    image: newItem.image,
                    quantity: qty,
                    totalPrice: newItem.price * qty,
                });
            } else {
                existingItem.quantity += qty;
                existingItem.totalPrice = existingItem.price * existingItem.quantity;
            }
            recalc(state);
            saveCartToLocalStorage(state);
        }, updateQuantity: (state, action) => {
            const {id, quantity} = action.payload;
            const item = state.items.find((i) => String(i.id) === String(id));
            if (!item) return;
            item.quantity = Math.max(1, Number(quantity) || 1);
            item.totalPrice = item.price * item.quantity;
            recalc(state);
            saveCartToLocalStorage(state);
        }, removeFromCart: (state, action) => {
            const id = action.payload;
            state.items = state.items.filter((item) => String(item.id) !== String(id));
            recalc(state);
            saveCartToLocalStorage(state);
        }, clearCart: (state) => {
            state.items = [];
            state.totalQuantity = 0;
            state.totalAmount = 0;
            state.coupon = null;
            localStorage.removeItem('cartItems');
            localStorage.removeItem('totalQuantity');
            localStorage.removeItem('totalAmount');
            localStorage.removeItem('cartCoupon');
        }, removeCoupon: (state) => {
            state.coupon = null;
            saveCartToLocalStorage(state);
        },

        applyCoupon: (state, action) => {
            state.coupon = action.payload || null;
            saveCartToLocalStorage(state);
        },
    },
});

export const {addToCart, updateQuantity, removeFromCart, clearCart, removeCoupon, applyCoupon} = cartSlice.actions;
export default cartSlice.reducer;