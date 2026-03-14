import axios from 'axios'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Header } from '../components/Header'
import CheckmarkIcon from '../assets/images/icons/checkmark.png'
import './HomePage.css'

export function HomePage() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [quantities, setQuantities] = useState({});
    const [addedToCart, setAddedToCart] = useState({});
    const [searchParams] = useSearchParams();

    const searchTerm = searchParams.get('search') || '';

    useEffect(() => {
        axios.get('/api/products')
            .then((response) => {
                setProducts(response.data)
            });

        axios.get('/api/cart-items').then((response) => {
            setCart(response.data)
        })
    }, []);

    const filteredProducts = searchTerm
        ? products.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (product.keywords && product.keywords.some(k =>
                k.toLowerCase().includes(searchTerm.toLowerCase())
            ))
          )
        : products;

    function handleQuantityChange(productId, value) {
        setQuantities(prev => ({ ...prev, [productId]: parseInt(value) }));
    }

    function handleAddToCart(productId) {
        const quantity = quantities[productId] || 1;
        axios.post('/api/cart-items', { productId, quantity })
            .then(() => {
                setCart(prev => {
                    const existing = prev.find(item => item.productId === productId);
                    if (existing) {
                        return prev.map(item =>
                            item.productId === productId
                                ? { ...item, quantity: item.quantity + quantity }
                                : item
                        );
                    }
                    return [...prev, { productId, quantity }];
                });
                setAddedToCart(prev => ({ ...prev, [productId]: true }));
                setTimeout(() => {
                    setAddedToCart(prev => ({ ...prev, [productId]: false }));
                }, 2000);
            })
            .catch(() => {
                alert('Failed to add item to cart. Please try again.');
            });
    }

    return (
        <>
            <title>ReberoShop</title>
            <link rel="icon" href="home-favicon.png" />
            <Header cart={cart} />

            <div className="home-page">
                {searchTerm && (
                    <div className="search-results-label">
                        Search results for: <strong>{searchTerm}</strong>
                        {filteredProducts.length === 0 && ' — No products found.'}
                    </div>
                )}
                <div className="products-grid">
                    {filteredProducts.map((product) => {
                        return (
                            <div key={product.id} className="product-container">
                                <div className="product-image-container">
                                    <img className="product-image"
                                        src={product.image} />
                                </div>

                                <div className="product-name limit-text-to-2-lines">
                                    {product.name}
                                </div>

                                <div className="product-rating-container">
                                    <img className="product-rating-stars"
                                        src={`images/ratings/rating-${product.rating.stars * 10}.png`} />
                                    <div className="product-rating-count link-primary">
                                        {product.rating.count}
                                    </div>
                                </div>

                                <div className="product-price">
                                    ${(product.priceCents / 100).toFixed(2)}
                                </div>

                                <div className="product-quantity-container">
                                    <select
                                        value={quantities[product.id] || 1}
                                        onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                    >
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                        <option value="6">6</option>
                                        <option value="7">7</option>
                                        <option value="8">8</option>
                                        <option value="9">9</option>
                                        <option value="10">10</option>
                                    </select>
                                </div>

                                <div className="product-spacer"></div>

                                <div
                                    className="added-to-cart"
                                    style={{ opacity: addedToCart[product.id] ? 1 : 0 }}
                                >
                                    <img src={CheckmarkIcon} />
                                    Added
                                </div>

                                <button
                                    className="add-to-cart-button button-primary"
                                    onClick={() => handleAddToCart(product.id)}
                                >
                                    Add to Cart
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    )
}