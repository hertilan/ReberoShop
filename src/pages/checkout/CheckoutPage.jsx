import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import axios from 'axios'
import './CheckoutPage.css'
import { CheckoutPageHeader } from './CheckoutHeader'

const DELIVERY_OPTIONS = [
    { id: '1', days: 7, priceCents: 0 },
    { id: '2', days: 3, priceCents: 499 },
    { id: '3', days: 1, priceCents: 999 },
];

function getDeliveryDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatDeliveryPrice(priceCents) {
    return priceCents === 0 ? 'FREE Shipping' : `$${(priceCents / 100).toFixed(2)} - Shipping`;
}

function formatMoney(cents) {
    return `$${(cents / 100).toFixed(2)}`;
}

export function CheckoutPage() {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [selectedDelivery, setSelectedDelivery] = useState({});
    const [updatingItem, setUpdatingItem] = useState({});
    const [updateQuantity, setUpdateQuantity] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCart();
    }, []);

    function loadCart() {
        setLoading(true);
        Promise.all([
            axios.get('/api/products'),
            axios.get('/api/cart-items'),
        ]).then(([productsRes, cartRes]) => {
            const products = productsRes.data;
            const cartData = cartRes.data;
            const merged = cartData
                .map(item => {
                    const product = products.find(p => p.id === item.productId);
                    if (!product) return null;
                    return { ...product, productId: item.productId, quantity: item.quantity };
                })
                .filter(Boolean);
            setCartItems(merged);
        }).catch(() => {
            setCartItems([]);
        }).finally(() => {
            setLoading(false);
        });
    }

    function handleDeleteItem(productId) {
        axios.delete(`/api/cart-items/${productId}`)
            .then(() => {
                setCartItems(prev => prev.filter(item => item.productId !== productId));
            })
            .catch(() => {
                alert('Failed to remove item. Please try again.');
            });
    }

    function handleUpdateToggle(productId, currentQty) {
        setUpdatingItem(prev => ({ ...prev, [productId]: !prev[productId] }));
        setUpdateQuantity(prev => ({ ...prev, [productId]: currentQty }));
    }

    function handleUpdateSave(productId) {
        const qty = updateQuantity[productId];
        if (!qty || qty < 1) return;
        axios.patch(`/api/cart-items/${productId}`, { quantity: qty })
            .then(() => {
                setCartItems(prev =>
                    prev.map(item =>
                        item.productId === productId ? { ...item, quantity: qty } : item
                    )
                );
                setUpdatingItem(prev => ({ ...prev, [productId]: false }));
            })
            .catch(() => {
                alert('Failed to update quantity. Please try again.');
            });
    }

    function handleDeliveryChange(productId, optionId) {
        setSelectedDelivery(prev => ({ ...prev, [productId]: optionId }));
    }

    function handlePlaceOrder() {
        axios.post('/api/orders', {
            items: cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                deliveryOptionId: selectedDelivery[item.productId] || '1',
            })),
        }).then(() => {
            navigate('/orders');
        }).catch(() => {
            alert('Failed to place order. Please try again.');
        });
    }

    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const itemsTotal = cartItems.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    const shippingTotal = cartItems.reduce((sum, item) => {
        const optionId = selectedDelivery[item.productId] || '1';
        const option = DELIVERY_OPTIONS.find(o => o.id === optionId);
        return sum + (option ? option.priceCents : 0);
    }, 0);
    const subtotal = itemsTotal + shippingTotal;
    const tax = Math.round(subtotal * 0.1);
    const orderTotal = subtotal + tax;

    return (
        <>
            <title>Checkout</title>
            <link rel="icon" href="cart-favicon.png" />

            <CheckoutPageHeader itemCount={totalQuantity} />

            <div className="checkout-page">
                <div className="page-title">Review your order</div>

                {loading && <div>Loading...</div>}

                {!loading && cartItems.length === 0 && (
                    <div className="empty-cart-message">
                        Your cart is empty.
                    </div>
                )}

                {!loading && cartItems.length > 0 && (
                    <div className="checkout-grid">
                        <div className="order-summary">
                            {cartItems.map((item) => {
                                const optionId = selectedDelivery[item.productId] || '1';
                                const option = DELIVERY_OPTIONS.find(o => o.id === optionId);
                                const deliveryDate = getDeliveryDate(option ? option.days : 7);
                                const isUpdating = updatingItem[item.productId];

                                return (
                                    <div key={item.productId} className="cart-item-container">
                                        <div className="delivery-date">
                                            Delivery date: {deliveryDate}
                                        </div>

                                        <div className="cart-item-details-grid">
                                            <img
                                                className="product-image"
                                                src={item.image}
                                                alt={item.name}
                                            />

                                            <div className="cart-item-details">
                                                <div className="product-name">{item.name}</div>
                                                <div className="product-price">
                                                    {formatMoney(item.priceCents)}
                                                </div>
                                                <div className="product-quantity">
                                                    {isUpdating ? (
                                                        <>
                                                            <span>Quantity: </span>
                                                            <select
                                                                value={updateQuantity[item.productId] || item.quantity}
                                                                onChange={(e) =>
                                                                    setUpdateQuantity(prev => ({
                                                                        ...prev,
                                                                        [item.productId]: parseInt(e.target.value),
                                                                    }))
                                                                }
                                                            >
                                                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                                                    <option key={n} value={n}>{n}</option>
                                                                ))}
                                                            </select>
                                                            <span
                                                                className="update-quantity-link link-primary"
                                                                onClick={() => handleUpdateSave(item.productId)}
                                                            >
                                                                Save
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span>
                                                                Quantity: <span className="quantity-label">{item.quantity}</span>
                                                            </span>
                                                            <span
                                                                className="update-quantity-link link-primary"
                                                                onClick={() => handleUpdateToggle(item.productId, item.quantity)}
                                                            >
                                                                Update
                                                            </span>
                                                        </>
                                                    )}
                                                    <span
                                                        className="delete-quantity-link link-primary"
                                                        onClick={() => handleDeleteItem(item.productId)}
                                                    >
                                                        Delete
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="delivery-options">
                                                <div className="delivery-options-title">
                                                    Choose a delivery option:
                                                </div>
                                                {DELIVERY_OPTIONS.map(opt => (
                                                    <div
                                                        key={opt.id}
                                                        className="delivery-option"
                                                        onClick={() => handleDeliveryChange(item.productId, opt.id)}
                                                    >
                                                        <input
                                                            type="radio"
                                                            className="delivery-option-input"
                                                            name={`delivery-${item.productId}`}
                                                            checked={optionId === opt.id}
                                                            onChange={() => handleDeliveryChange(item.productId, opt.id)}
                                                        />
                                                        <div>
                                                            <div className="delivery-option-date">
                                                                {getDeliveryDate(opt.days)}
                                                            </div>
                                                            <div className="delivery-option-price">
                                                                {formatDeliveryPrice(opt.priceCents)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="payment-summary">
                            <div className="payment-summary-title">
                                Payment Summary
                            </div>

                            <div className="payment-summary-row">
                                <div>Items ({totalQuantity}):</div>
                                <div className="payment-summary-money">{formatMoney(itemsTotal)}</div>
                            </div>

                            <div className="payment-summary-row">
                                <div>Shipping &amp; handling:</div>
                                <div className="payment-summary-money">{formatMoney(shippingTotal)}</div>
                            </div>

                            <div className="payment-summary-row subtotal-row">
                                <div>Total before tax:</div>
                                <div className="payment-summary-money">{formatMoney(subtotal)}</div>
                            </div>

                            <div className="payment-summary-row">
                                <div>Estimated tax (10%):</div>
                                <div className="payment-summary-money">{formatMoney(tax)}</div>
                            </div>

                            <div className="payment-summary-row total-row">
                                <div>Order total:</div>
                                <div className="payment-summary-money">{formatMoney(orderTotal)}</div>
                            </div>

                            <button
                                className="place-order-button button-primary"
                                onClick={handlePlaceOrder}
                            >
                                Place your order
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}