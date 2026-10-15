import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, Check, ChevronRight, Heart, Menu, Minus, Plus, ShoppingBag, SlidersHorizontal, Sparkles, Trash2, X } from 'lucide-react';
import { products as fallbackProducts } from './data.js';
import { api } from './lib/api.js';

const StoreContext = createContext(null);
const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
const useStore = () => useContext(StoreContext);

function Header() {
  const { cart } = useStore();
  const count = cart.reduce((n, item) => n + item.qty, 0);
  const [menuOpen, setMenuOpen] = useState(false);
  return <>
    <div className="announcement">GOOD SHOES. GOOD DAYS. <span>Free shipping on orders over ₹2,999</span></div>
    <header className="header">
      <button className="icon-btn mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      <Link to="/" className="brand">stride<span>.</span></Link>
      <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
        <NavLink to="/shop" onClick={() => setMenuOpen(false)}>Shop all</NavLink><a href="/#collections" onClick={() => setMenuOpen(false)}>Collections</a><a href="/#story" onClick={() => setMenuOpen(false)}>Our story</a>
      </nav>
      <div className="header-actions"><Link to="/shop" className="search-link">Find your pair <ArrowRight size={15}/></Link><Link to="/cart" className="bag-link" aria-label={`Cart, ${count} items`}><ShoppingBag size={20}/><span className="bag-count">{count}</span></Link></div>
    </header>
  </>;
}

function ProductCard({ product }) {
  const { addToCart } = useStore();
  const [liked, setLiked] = useState(false);
  return <article className="product-card">
    <div className="product-image" style={{ background: product.bg }}>
      {product.tag && <span className="product-tag">{product.tag}</span>}
      <button className={`heart-btn ${liked ? 'liked' : ''}`} onClick={() => setLiked(!liked)} aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}><Heart size={18} fill={liked ? 'currentColor' : 'none'}/></button>
      <img src={product.image} alt={product.name} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <button className="quick-add" onClick={() => addToCart(product, 1)}>Quick add <Plus size={15}/></button>
    </div>
    <div className="product-info"><div><h3>{product.name}</h3><p>{product.color}</p></div><div className="price-block"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div></div>
    <div className="product-category">{product.category}</div>
  </article>;
}

function ProductGrid({ items }) { return <div className="product-grid">{items.map(p => <ProductCard key={p.id} product={p}/>)}</div>; }

function Home() {
  const { products } = useStore();
  const featured = products.slice(0, 4);
  return <main>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> THE EVERYDAY COLLECTION</div><h1>Move how<br/>you <em>feel.</em></h1><p>Good-looking sneakers for wherever the day takes you. Designed for comfort, made for your kind of pace.</p><div className="hero-buttons"><Link className="btn btn-dark" to="/shop">Shop sneakers <ArrowRight size={17}/></Link><a className="text-link" href="#story">Get to know us <ArrowDownRight size={16}/></a></div><div className="hero-footnote"><div className="avatar-stack"><span>✦</span><span>✦</span><span>✦</span></div><span><strong>4.8/5</strong> from people on the move</span></div></div>
      <div className="hero-art"><div className="hero-circle"></div><div className="hero-stamp">MADE TO<br/>MOVE <span>↗</span></div><img src={products[0].image} alt="Red athletic sneaker from the Stride collection"/><div className="hero-product-label"><span>01 / THE DAILY RUNNER</span><strong>Cloud Runner</strong><span>From ₹3,499</span></div><div className="hero-side-note">FIND YOUR<br/>OWN PACE.</div></div>
      <div className="hero-bottom-line"><span>COMFORT, WITHOUT COMPROMISE.</span><span>01 — 06 / NEW SEASON</span></div>
    </section>
    <section className="trust-strip"><div><Sparkles size={18}/><span>Comfort from first step</span></div><div><Check size={18}/><span>Easy 7-day returns</span></div><div><ArrowRight size={18}/><span>Free shipping over ₹2,999</span></div></section>
    <section className="section products-section" id="collections"><div className="section-heading"><div><div className="eyebrow">THE LINE-UP</div><h2>Pairs worth <em>going places.</em></h2></div><Link to="/shop" className="text-link">Shop all styles <ArrowRight size={16}/></Link></div><ProductGrid items={featured}/></section>
    <section className="story-section" id="story"><div className="story-image"><img src={products[3].image} alt="Classic sneaker detail" loading="lazy"/><span className="image-note">LESS FUSS. MORE FEEL.</span></div><div className="story-copy"><div className="eyebrow">A LITTLE ABOUT US</div><h2>Life moves fast.<br/>Your shoes should<br/><em>keep up.</em></h2><p>We believe your everyday pair should do more than look good. It should feel right, go with everything, and be ready for the long way home.</p><Link to="/shop" className="btn btn-dark">Meet your next pair <ArrowRight size={17}/></Link><span className="story-number">S / 001</span></div></section>
    <section className="newsletter"><div><div className="eyebrow">THE STRIDE LETTER</div><h2>Good things are<br/> <em>on the way.</em></h2></div><form onSubmit={e => {e.preventDefault(); alert('You’re on the list — thanks for joining Stride!');}}><label htmlFor="email">Occasional updates. New drops. No noise.</label><div className="email-field"><input id="email" type="email" placeholder="Your email address" required/><button aria-label="Subscribe"><ArrowRight/></button></div></form></section>
  </main>;
}

function Shop() {
  const { products } = useStore();
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [showFilters, setShowFilters] = useState(false);
  const categories = ['All', 'Running', 'Lifestyle', 'Walking', 'Outdoor'];
  const filtered = useMemo(() => {
    let list = products.filter(p => (category === 'All' || p.category === category) && p.price <= maxPrice);
    if (sort === 'low') list = [...list].sort((a,b) => a.price-b.price);
    if (sort === 'high') list = [...list].sort((a,b) => b.price-a.price);
    return list;
  }, [category, sort, maxPrice]);
  return <main className="page-shell"><div className="shop-intro"><div className="eyebrow">THE FULL COLLECTION</div><h1>Find your <em>stride.</em></h1><p>From first coffee to last train. Find the pair that feels like you.</p></div><div className="shop-toolbar"><div className="category-pills">{categories.map(c => <button key={c} className={category===c?'pill active':'pill'} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="shop-controls"><button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={16}/> Filters</button><label className="sort-select">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div></div>
    {showFilters && <div className="filter-panel"><label>Maximum price: <strong>{money(maxPrice)}</strong><input type="range" min="2000" max="5000" step="100" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}/></label><button className="text-link" onClick={()=>{setMaxPrice(5000);setCategory('All');}}>Clear filters <X size={14}/></button></div>}
    <div className="results-line">{filtered.length} styles to make moves in</div>{filtered.length ? <ProductGrid items={filtered}/> : <div className="empty-state"><h2>No pairs found.</h2><p>Try a different category or price range.</p><button className="btn btn-dark" onClick={()=>{setCategory('All');setMaxPrice(5000);}}>Reset filters</button></div>}
  </main>;
}

function Cart() {
  const { cart, updateQty, removeFromCart, subtotal } = useStore();
  const navigate = useNavigate();
  const shipping = subtotal >= 2999 || subtotal === 0 ? 0 : 99;
  if (!cart.length) return <main className="page-shell empty-cart"><div className="empty-bag"><ShoppingBag size={30}/></div><div className="eyebrow">YOUR BAG, FOR NOW</div><h1>It’s a little <em>light here.</em></h1><p>Your next favourite pair is just around the corner.</p><Link className="btn btn-dark" to="/shop">Explore sneakers <ArrowRight size={17}/></Link></main>;
  return <main className="page-shell cart-page"><div className="page-title-row"><div><div className="eyebrow">YOUR SELECTION</div><h1>Your shopping <em>bag.</em></h1></div><Link to="/shop" className="text-link">Keep shopping <ArrowRight size={16}/></Link></div><div className="cart-layout"><section className="cart-items"><div className="cart-column-head"><span>PRODUCT</span><span>QUANTITY</span><span>TOTAL</span></div>{cart.map(({product,qty})=><article className="cart-item" key={product.id}><div className="cart-product"><div className="cart-thumb" style={{background:product.bg}}><img src={product.image} alt={product.name}/></div><div><h3>{product.name}</h3><p>{product.color}</p><strong>{money(product.price)}</strong><button className="remove-btn" onClick={()=>removeFromCart(product.id)}><Trash2 size={14}/> Remove</button></div></div><div className="qty-control"><button aria-label="Decrease quantity" onClick={()=>updateQty(product.id,qty-1)}><Minus size={14}/></button><span>{qty}</span><button aria-label="Increase quantity" onClick={()=>updateQty(product.id,qty+1)}><Plus size={14}/></button></div><strong className="line-total">{money(product.price*qty)}</strong></article>)}</section><aside className="order-summary"><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="summary-line"><span>Shipping</span><span>{shipping===0?'FREE':money(shipping)}</span></div>{subtotal>0&&subtotal<2999&&<p className="shipping-note">You’re {money(2999-subtotal)} away from free shipping.</p>}<div className="summary-total"><span>Total</span><strong>{money(subtotal+shipping)}</strong></div><button className="btn btn-dark checkout-btn" onClick={()=>navigate('/checkout')}>Continue to checkout <ArrowRight size={17}/></button><p className="secure-note"><Check size={14}/> Secure checkout · Demo store</p></aside></div></main>;
}

function Checkout() {
  const { cart, subtotal, clearCart } = useStore();
  const navigate = useNavigate();
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [payment, setPayment] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const shipping = subtotal >= 2999 || subtotal === 0 ? 0 : 99;
  if (!cart.length && !placed) return <main className="page-shell empty-cart"><div className="eyebrow">CHECKOUT</div><h1>Your bag is <em>empty.</em></h1><p>Add a pair before heading to checkout.</p><Link className="btn btn-dark" to="/shop">Shop sneakers <ArrowRight size={17}/></Link></main>;
  if (placed) return <main className="page-shell success-page"><div className="success-icon"><Check size={34}/></div><div className="eyebrow">ORDER SAVED · CASH ON DELIVERY</div><h1>That’s a good <em>move.</em></h1><p>Your order has been saved to the Stride database. No online payment was taken.</p><div className="order-number">ORDER NUMBER <strong>{orderNumber}</strong></div><Link className="btn btn-dark" to="/shop">Back to the shop <ArrowRight size={17}/></Link></main>;
  const submit = async e => {
    e.preventDefault();
    setSubmitting(true); setCheckoutError('');
    const form = new FormData(e.currentTarget);
    const customer = { email: form.get('email'), phone: form.get('phone'), firstName: form.get('firstName'), lastName: form.get('lastName'), address: form.get('address'), city: form.get('city'), state: form.get('state'), pin: form.get('pin'), country: form.get('country') };
    try {
      const result = await api.createOrder({ customer, paymentMethod: payment, items: cart.map(({product, qty}) => ({ productId: product.id, quantity: qty })) });
      setOrderNumber(result.orderNumber); setPlaced(true); clearCart(); window.scrollTo({top:0,behavior:'smooth'});
    } catch (error) { setCheckoutError(error.message || 'Could not place the order. Check that the backend and MySQL are running.'); }
    finally { setSubmitting(false); }
  };
  return <main className="page-shell checkout-page"><div className="page-title-row"><div><div className="eyebrow">ALMOST YOURS</div><h1>Checkout, <em>easy.</em></h1></div><span className="checkout-step">01 BAG <ChevronRight size={14}/> <strong>02 DETAILS</strong> <ChevronRight size={14}/> 03 DONE</span></div><form className="checkout-layout" onSubmit={submit}><section className="checkout-form"><div className="form-section"><div className="form-heading"><span>01</span><div><h2>Contact details</h2><p>Where can we reach you?</p></div></div><div className="field-grid"><label className="full-field">Email address<input type="email" name="email" placeholder="you@example.com" required/></label><label className="full-field">Phone number<input type="tel" name="phone" placeholder="10-digit mobile number" pattern="[0-9]{10}" title="Enter a 10-digit phone number" required/></label></div></div><div className="form-section"><div className="form-heading"><span>02</span><div><h2>Delivery address</h2><p>Where should we send your new pair?</p></div></div><div className="field-grid"><label>First name<input name="firstName" autoComplete="given-name" required/></label><label>Last name<input name="lastName" autoComplete="family-name" required/></label><label className="full-field">Street address<input name="address" autoComplete="street-address" placeholder="House / flat, street, area" required/></label><label>City<input name="city" autoComplete="address-level2" required/></label><label>State<input name="state" autoComplete="address-level1" required/></label><label>PIN code<input name="pin" inputMode="numeric" pattern="[0-9]{6}" title="Enter a 6-digit PIN code" autoComplete="postal-code" required/></label><label>Country<input name="country" defaultValue="India" required/></label></div></div><div className="form-section"><div className="form-heading"><span>03</span><div><h2>Payment method</h2><p>Choose how you’d like to pay.</p></div></div><label className={`payment-option ${payment==='cod'?'selected':''}`}><input type="radio" name="payment" value="cod" checked={payment==='cod'} onChange={e=>setPayment(e.target.value)}/><span><strong>Cash on delivery</strong><small>Pay when your shoes arrive</small></span><span className="payment-badge">DEMO</span></label><label className={`payment-option ${payment==='online'?'selected':''}`}><input type="radio" name="payment" value="online" checked={payment==='online'} disabled/><span><strong>Online payment</strong><small>Coming later — payment gateway not connected</small></span><span className="payment-badge">SOON</span></label><p className="demo-warning">Orders are saved to the database. Online payments are not connected yet; selecting online is not a real payment.</p></div></section><aside className="order-summary checkout-summary"><h2>Your order</h2>{cart.map(({product,qty})=><div className="mini-order-item" key={product.id}><div className="mini-thumb" style={{background:product.bg}}><img src={product.image} alt=""/><span>{qty}</span></div><div className="mini-order-name"><strong>{product.name}</strong><small>{product.color}</small></div><strong>{money(product.price*qty)}</strong></div>)}<div className="summary-line"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="summary-line"><span>Shipping</span><span>{shipping===0?'FREE':money(shipping)}</span></div><div className="summary-total"><span>Total</span><strong>{money(subtotal+shipping)}</strong></div>{checkoutError && <p role="alert" className="demo-warning">{checkoutError}</p>}<button type="submit" disabled={submitting} className="btn btn-dark checkout-btn">{submitting ? 'Placing order…' : 'Place order'} <ArrowRight size={17}/></button><p className="secure-note"><Check size={14}/> Order saved on the server · COD only</p></aside></form></main>;
}

function Footer() { return <footer className="footer"><div className="footer-main"><Link to="/" className="brand">stride<span>.</span></Link><p>Made for the everyday extraordinary.</p><Link to="/shop" className="footer-shop">Find your stride <ArrowRight size={16}/></Link></div><div className="footer-bottom"><span>© 2026 STRIDE STUDIO</span><span>MADE FOR MOVING FORWARD.</span><Link to="/cart">Your bag</Link></div></footer>; }

export default function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [apiStatus, setApiStatus] = useState('loading');
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('stride-cart') || '[]'); } catch { return []; } });
  useEffect(() => {
    let active = true;
    api.getProducts().then(rows => { if (active) { setProducts(rows); setApiStatus('connected'); } })
      .catch(() => { if (active) setApiStatus('offline'); });
    return () => { active = false; };
  }, []);
  useEffect(() => { localStorage.setItem('stride-cart', JSON.stringify(cart)); }, [cart]);
  // Refresh old cart snapshots with the latest database product details when API data loads.
  useEffect(() => {
    if (apiStatus !== 'connected') return;
    setCart(current => current.map(item => {
      const latest = products.find(product => product.id === item.product.id);
      return latest ? { ...item, product: latest } : item;
    }).filter(item => products.some(product => product.id === item.product.id)));
  }, [apiStatus, products]);
  const addToCart = (product, qty=1) => setCart(current => { const found = current.find(i=>i.product.id===product.id); return found ? current.map(i=>i.product.id===product.id?{...i,qty:i.qty+qty}:i) : [...current,{product,qty}]; });
  const updateQty = (id, qty) => setCart(current => qty<1 ? current.filter(i=>i.product.id!==id) : current.map(i=>i.product.id===id?{...i,qty}:i));
  const removeFromCart = id => setCart(current => current.filter(i=>i.product.id!==id));
  const clearCart = () => setCart([]);
  const subtotal = cart.reduce((sum,item)=>sum+item.product.price*item.qty,0);
  const value = { products, apiStatus, cart, addToCart, updateQty, removeFromCart, clearCart, subtotal };
  return <StoreContext.Provider value={value}><Header/>{apiStatus === 'offline' && <div className="announcement" role="status">Backend offline — showing sample products. Start the API for database products and checkout.</div>}<Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="*" element={<main className="page-shell empty-cart"><h1>Page not found.</h1><Link className="btn btn-dark" to="/">Back home</Link></main>}/></Routes><Footer/></StoreContext.Provider>;
}
