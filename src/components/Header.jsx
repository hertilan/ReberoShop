import { NavLink, useNavigate } from 'react-router'
import { useState } from 'react'
import './Header.css'
import  Logowhite  from '../assets/images/logo-white.png'
import  MobileLogowhite  from '../assets/images/mobile-logo-white.png'
import SearchIcon from '../assets/images/icons/search-icon.png'
import CartIcon from '../assets/images/icons/cart-icon.png'

export function Header({ cart = [] }) {
    const navigate = useNavigate();
    const [searchInput, setSearchInput] = useState('');

    let totalQuantity = 0;
    cart.forEach((cartItem) => {
        totalQuantity += cartItem.quantity
    })

    function handleSearch() {
        const term = searchInput.trim();
        if (term) {
            navigate(`/?search=${encodeURIComponent(term)}`);
        } else {
            navigate('/');
        }
    }

    return (
        <div className="header">
            <div className="left-section">
                <NavLink to="/" className="header-link">
                    <img className="logo"
                        src={Logowhite} />
                    <img className="mobile-logo"
                        src={MobileLogowhite} />
                </NavLink>
            </div>

            <div className="middle-section">
                <input
                    className="search-bar"
                    type="text"
                    placeholder="Search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />

                <button className="search-button" onClick={handleSearch}>
                    <img className="search-icon" src={SearchIcon} />
                </button>
            </div>

            <div className="right-section">
                <NavLink className="orders-link header-link" to="/orders">
                    <span className="orders-text">Orders</span>
                </NavLink>

                <NavLink className="cart-link header-link" to="/checkout">
                    <img className="cart-icon" src={CartIcon} />
                    <div className="cart-quantity">{totalQuantity}</div>
                    <div className="cart-text">Cart</div>
                </NavLink>
            </div>
        </div>
    )
}