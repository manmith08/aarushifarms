import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import type { Product } from './components/ProductCard';
import { FarmerShowcase } from './components/FarmerShowcase';
import type { FarmerProfile } from './components/FarmerShowcase';
import { CartModal } from './components/CartModal';
import { AdminPortal } from './components/AdminPortal';
import { ProductDetail } from './components/ProductDetail';
import { Award, MapPin, Truck, RefreshCw, ShoppingCart } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_API_URL || 'https://aarushifarms.manmithreddy94.workers.dev';

interface CartItem {
  product: Product;
  quantity: number;
}

function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'story' | 'admin'>('shop');
  const [products, setProducts] = useState<Product[]>([]);
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string } | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('admin_token'));
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [farmers, setFarmers] = useState<FarmerProfile[]>([]);

  const triggerToast = (message: string) => {
    setToast({ message });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync hash changes into state (Browser Back/Forward navigation support)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const cleanHash = hash.replace(/^#\/?/, '');
      
      if (cleanHash === 'heritage' || cleanHash === 'story') {
        setActiveTab('story');
        setSelectedProduct(null);
      } else if (cleanHash === 'admin') {
        setActiveTab('admin');
        setSelectedProduct(null);
      } else if (cleanHash.startsWith('product/')) {
        const id = cleanHash.replace('product/', '');
        if (products.length > 0) {
          const prod = products.find(p => p.id === id);
          if (prod) {
            setSelectedProduct(prod);
            setActiveTab('shop');
          } else {
            setSelectedProduct(null);
            setActiveTab('shop');
          }
        } else {
          setPendingProductId(id);
          setActiveTab('shop');
        }
      } else {
        setActiveTab('shop');
        setSelectedProduct(null);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [products]);

  // Resolve pending product detail view on data load
  useEffect(() => {
    if (pendingProductId && products.length > 0) {
      const prod = products.find(p => p.id === pendingProductId);
      if (prod) {
        setSelectedProduct(prod);
      }
      setPendingProductId(null);
    }
  }, [pendingProductId, products]);

  // Sync state changes to browser URL hash
  useEffect(() => {
    if (selectedProduct) {
      if (window.location.hash !== `#/product/${selectedProduct.id}`) {
        window.location.hash = `/product/${selectedProduct.id}`;
      }
    } else {
      if (activeTab === 'story') {
        if (window.location.hash !== '#/heritage') {
          window.location.hash = '/heritage';
        }
      } else if (activeTab === 'admin') {
        if (window.location.hash !== '#/admin') {
          window.location.hash = '/admin';
        }
      } else {
        if (window.location.hash !== '#/market') {
          window.location.hash = '/market';
        }
      }
    }
  }, [activeTab, selectedProduct]);
  
  // Loading & Error States
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [dbSetupRequired, setDbSetupRequired] = useState(false);
  const [apiError, setApiError] = useState('');

  // Selected category filter
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Load products and profile from API
  const fetchData = async () => {
    setApiError('');
    
    // Fetch Products
    try {
      setLoadingProducts(true);
      const res = await fetch(`${BACKEND_URL}/api/products`);
      const data = await res.json();
      
      if (res.ok) {
        setProducts(data);
        setDbSetupRequired(false);
      } else if (data.setupRequired) {
        setDbSetupRequired(true);
      } else {
        setApiError(data.error || 'Failed to fetch products');
      }
    } catch (err) {
      setApiError('Unable to connect to the backend API. Please make sure the Hono worker is running.');
    } finally {
      setLoadingProducts(false);
    }

    // Fetch Farmer Profile and List of All Farmers
    try {
      setLoadingProfile(true);
      const res = await fetch(`${BACKEND_URL}/api/farmer-info`);
      if (res.ok) {
        const data = await res.json();
        setFarmerProfile(data);
      }
      
      const resFarmers = await fetch(`${BACKEND_URL}/api/farmers`);
      if (resFarmers.ok) {
        const dataFarmers = await resFarmers.json();
        setFarmers(dataFarmers);
      }
    } catch (err) {
      console.error('Failed to load farmer info:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchData();
    
    // Verify admin token if exists
    if (adminToken) {
      fetch(`${BACKEND_URL}/api/auth/verify`, {
        headers: { 'Authorization': adminToken }
      })
        .then(res => {
          if (!res.ok) {
            setAdminToken(null);
            localStorage.removeItem('admin_token');
          }
        })
        .catch(() => {
          // If server is offline, keep local state
        });
    }

    // Load Cart from localStorage
    const savedCart = localStorage.getItem('aarushi_farms_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (_) {}
    }
  }, []);

  // Save Cart to localStorage on change
  useEffect(() => {
    localStorage.setItem('aarushi_farms_cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    triggerToast(`🛒 Added ${product.name} to basket!`);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filter products by selected category and search query
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || 
      (selectedCategory === 'Herbs' && (p.category.toLowerCase().includes('herb') || p.category.toLowerCase().includes('green'))) ||
      p.category.toLowerCase() === selectedCategory.toLowerCase();
      
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', 'Vegetables', 'Fruits', 'Herbs', 'Other'];

  return (
    <div style={styles.appWrapper}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedProduct(null);
        }}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        isAdmin={!!adminToken}
      />

      <main style={styles.mainContent}>
        {activeTab === 'shop' && (
          selectedProduct ? (
            <ProductDetail
              product={selectedProduct}
              grower={farmers.find(f => f.id === selectedProduct.farmerId) || farmerProfile}
              onBack={() => setSelectedProduct(null)}
              onAddToCart={handleAddToCart}
              quantityInCart={cart.find((item) => item.product.id === selectedProduct.id)?.quantity || 0}
              onUpdateQuantity={handleUpdateQuantity}
              backendUrl={BACKEND_URL}
            />
          ) : (
            <div className="fade-in">
              {/* Elegant Background Video Hero Banner */}
              <section style={styles.heroSection} className="hero-card-mobile">
                <div style={styles.heroVideoContainer}>
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={styles.heroVideo}
                    key={farmerProfile?.coverVideoUrl || 'default'}
                  >
                    <source
                      src={
                        farmerProfile?.coverVideoUrl
                          ? (farmerProfile.coverVideoUrl.startsWith('http')
                              ? farmerProfile.coverVideoUrl
                              : `${BACKEND_URL}${farmerProfile.coverVideoUrl}`)
                          : 'https://assets.mixkit.co/videos/preview/mixkit-farmer-hands-holding-fresh-soil-with-a-sprout-41617-large.mp4'
                      }
                      type="video/mp4"
                    />
                  </video>
                  <div style={styles.heroVideoOverlay} />
                </div>
                <div className="container" style={styles.heroContainer}>
                  <div style={styles.heroTextContent}>
                    <div style={styles.heroBadge}>
                      <Award size={14} /> 100% Organic & Fresh
                    </div>
                    <h1 className="hero-title" style={styles.heroTitle}>From Our Rich Soil, Direct to Your Table</h1>
                    <p className="hero-description" style={styles.heroDescription}>
                      Hand-harvested chemical-free premium mangoes and organic produce grown in the fertile soils of Karimnagar. Pure health delivered fresh.
                    </p>
                    <div style={styles.featuresRow}>
                      <div style={styles.featureItem}>
                        <Truck size={16} color="hsl(var(--accent))" /> <span style={{ color: '#fcfbf7' }}>Same-day Dispatch</span>
                      </div>
                      <div style={styles.featureItem}>
                        <MapPin size={16} color="hsl(var(--accent))" /> <span style={{ color: '#fcfbf7' }}>Karimnagar, Telangana</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Main store body */}
              <section style={styles.storeSection}>
                <div className="container">
                  {dbSetupRequired ? (
                    <div style={styles.warningBox} className="card-premium">
                      <h3 style={styles.warningTitle}>Database Setup Required</h3>
                      <p style={styles.warningText}>
                        The application is running, but the database connection is not yet configured.
                        Please follow the steps to connect your Neon PostgreSQL Database:
                      </p>
                      <ol style={styles.warningList}>
                        <li>Open the file <code style={styles.code}>backend/.dev.vars</code></li>
                        <li>Paste your database connection string in <code style={styles.code}>DATABASE_URL</code></li>
                        <li>Restart the backend server via Wrangler</li>
                      </ol>
                      <button className="btn-primary" onClick={fetchData}>
                        <RefreshCw size={16} /> Retry Connection
                      </button>
                    </div>
                  ) : apiError ? (
                    <div style={styles.errorBox} className="card-premium">
                      <h3 style={styles.errorTitle}>Connection Issue</h3>
                      <p style={styles.errorText}>{apiError}</p>
                      <button className="btn-primary" style={{ marginTop: '12px' }} onClick={fetchData}>
                        <RefreshCw size={16} /> Try Reconnecting
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Search Bar & Categories Filter Selector */}
                      <div style={styles.filterSection}>
                        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <h2 style={styles.catalogHeading}>Browse Our Harvest</h2>
                            
                            {/* Premium Search Input */}
                            <div className="search-bar-container" style={styles.searchBarContainer}>
                              <svg style={styles.searchIcon} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                              <input
                                type="text"
                                placeholder="Search fresh mangoes, herbs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={styles.searchInput}
                              />
                              {searchQuery && (
                                <button type="button" onClick={() => setSearchQuery('')} style={styles.searchClearBtn}>✕</button>
                              )}
                            </div>
                          </div>
                          
                          <div style={styles.categoryChips} className="category-chips-container">
                            {categories.map((cat) => (
                              <button
                                key={cat}
                                style={{
                                  ...styles.chip,
                                  ...(selectedCategory === cat ? styles.chipActive : {}),
                                }}
                                onClick={() => setSelectedCategory(cat)}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Products Grid */}
                      {loadingProducts ? (
                        <div style={styles.grid} className="products-grid-layout">
                          {[1, 2, 3, 4].map((n) => (
                            <div key={n} style={{ height: '380px' }} className="loading-skeleton" />
                          ))}
                        </div>
                      ) : filteredProducts.length === 0 ? (
                        <div style={styles.emptyProducts}>
                          <ShoppingCart size={48} color="hsl(var(--text-muted) / 0.4)" />
                          <h3 style={styles.emptyProductsTitle}>No products found</h3>
                          <p style={styles.emptyProductsText}>There are no items currently in stock for this category.</p>
                        </div>
                      ) : (
                        <div style={styles.grid} className="products-grid-layout">
                          {filteredProducts.map((product) => {
                            const qty = cart.find((i) => i.product.id === product.id)?.quantity || 0;
                            return (
                              <ProductCard
                                key={product.id}
                                product={product}
                                onAddToCart={handleAddToCart}
                                quantityInCart={qty}
                                onUpdateQuantity={handleUpdateQuantity}
                                backendUrl={BACKEND_URL}
                                onCardPress={setSelectedProduct}
                              />
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </section>
            </div>
          )
        )}

        {activeTab === 'story' && farmerProfile && (
          <FarmerShowcase profile={farmerProfile} backendUrl={BACKEND_URL} />
        )}

        {activeTab === 'story' && !farmerProfile && loadingProfile && (
          <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
            <RefreshCw size={32} className="loading-spin" color="hsl(var(--primary))" />
          </div>
        )}

        {activeTab === 'admin' && (
          <AdminPortal
            backendUrl={BACKEND_URL}
            products={products}
            farmers={farmers}
            farmerProfile={farmerProfile}
            onRefreshData={fetchData}
            token={adminToken}
            setToken={setAdminToken}
          />
        )}
      </main>

      {/* Cart Drawer */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        backendUrl={BACKEND_URL}
      />

      {/* Beautiful Footer */}
      <footer style={styles.footer}>
        <div className="container footer-grid-container" style={styles.footerGrid}>
          <div style={styles.footerCol}>
            <div style={styles.footerLogo}>
              <img src="/logo.png" alt="Aarushi Farms Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
              <span>Aarushi Farms</span>
            </div>
            <p style={styles.footerBio}>
              Bridging the gap between rich organic soil and your health. Delivering premium chemical-free mangoes and fresh harvest straight from our orchards to your home.
            </p>
          </div>

          <div style={styles.footerCol}>
            <h4 style={styles.footerHeading}>Operational Hours</h4>
            <p style={styles.footerText}>Monday – Saturday: 7:00 AM – 6:00 PM</p>
            <p style={styles.footerText}>Telangana & Major Indian Metro Cities</p>
          </div>

          <div style={styles.footerCol}>
            <h4 style={styles.footerHeading}>Contact Information</h4>
            <p style={styles.footerText}>WhatsApp Orders: +91 83748 52386</p>
            <p style={styles.footerText}>Direct Support: contact@aarushifarms.com</p>
          </div>
        </div>
        <div style={styles.footerBottom}>
          <div className="container footer-bottom-container" style={styles.footerBottomContent}>
            <span>© {new Date().getFullYear()} Aarushi Farms. Built for local organic growers. All rights reserved.</span>
            <span>Handpicked and delivered at peak ripeness.</span>
          </div>
        </div>
      </footer>

      {toast && (
        <div style={styles.toastCard} className="fade-in toast-card-wrapper">
          {toast.message}
        </div>
      )}

      {cartCount > 0 && !isCartOpen && (
        <button
          style={styles.floatingCartBtn}
          onClick={() => setIsCartOpen(true)}
          className="fade-in floating-cart-hover"
          type="button"
          aria-label="View Basket"
        >
          <ShoppingCart size={22} />
          <span style={styles.floatingCartCount}>{cartCount}</span>
        </button>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  appWrapper: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  mainContent: {
    flexGrow: 1,
  },
  heroSection: {
    position: 'relative',
    padding: '120px 0',
    backgroundColor: 'hsl(var(--primary))',
    overflow: 'hidden',
    minHeight: '480px',
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid hsl(var(--border))',
  },
  heroVideoContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  heroVideo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroVideoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to right, rgba(27, 61, 38, 0.88) 30%, rgba(27, 61, 38, 0.45) 100%)',
  },
  heroContainer: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
  },
  heroTextContent: {
    maxWidth: '700px',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'hsl(var(--accent))',
    color: '#1e252b',
    padding: '6px 12px',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: '16px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  },
  heroTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '3.6rem',
    fontWeight: '700',
    color: '#fcfbf7',
    lineHeight: '1.15',
    marginBottom: '20px',
    textShadow: '0 2px 4px rgba(0,0,0,0.25)',
  },
  heroDescription: {
    fontSize: '1.15rem',
    color: 'rgba(252, 251, 247, 0.92)',
    marginBottom: '32px',
    lineHeight: '1.65',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
  },
  featuresRow: {
    display: 'flex',
    gap: '24px',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.88rem',
    fontWeight: '600',
    color: 'hsl(var(--primary))',
  },
  storeSection: {
    padding: '60px 0 80px',
  },
  filterSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  catalogHeading: {
    fontFamily: 'var(--font-serif)',
    fontSize: '2rem',
    color: 'hsl(var(--primary))',
    fontWeight: '700',
  },
  categoryChips: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  chip: {
    border: '1px solid hsl(var(--border) / 0.8)',
    padding: '10px 22px',
    borderRadius: '24px',
    backgroundColor: 'hsl(var(--bg-white))',
    color: 'hsl(var(--text-muted))',
    fontWeight: '700',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  chipActive: {
    backgroundColor: 'hsl(var(--primary))',
    color: 'hsl(var(--bg-white))',
    borderColor: 'hsl(var(--primary))',
    boxShadow: '0 4px 14px hsl(var(--primary) / 0.12)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '30px',
  },
  warningBox: {
    padding: '36px',
    backgroundColor: 'hsl(38 92% 50% / 0.05)',
    border: '1.5px dashed hsl(var(--accent))',
    borderRadius: '16px',
    maxWidth: '600px',
    margin: '40px auto 0',
  },
  warningTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.6rem',
    color: 'hsl(var(--accent) / 0.95)',
    fontWeight: '700',
    marginBottom: '12px',
  },
  warningText: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.95rem',
    marginBottom: '20px',
    lineHeight: '1.5',
  },
  warningList: {
    paddingLeft: '20px',
    marginBottom: '24px',
    fontSize: '0.92rem',
    color: 'hsl(var(--text-main))',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  code: {
    backgroundColor: 'rgba(0,0,0,0.06)',
    padding: '2px 6px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '0.88rem',
  },
  errorBox: {
    padding: '32px',
    backgroundColor: 'hsl(340 85% 95% / 0.25)',
    border: '1px solid hsl(340 85% 60% / 0.2)',
    borderRadius: '16px',
    textAlign: 'center',
    maxWidth: '500px',
    margin: '40px auto 0',
  },
  errorTitle: {
    fontSize: '1.3rem',
    color: 'hsl(340 85% 45%)',
    fontWeight: '700',
    marginBottom: '8px',
  },
  errorText: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.95rem',
  },
  emptyProducts: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 0',
    textAlign: 'center',
    gap: '12px',
  },
  emptyProductsTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'hsl(var(--text-main))',
  },
  emptyProductsText: {
    fontSize: '0.9rem',
    color: 'hsl(var(--text-muted))',
    maxWidth: '320px',
  },
  footer: {
    backgroundColor: 'hsl(var(--primary))',
    color: '#fcfbf7',
    paddingTop: '60px',
    borderTop: '4px solid hsl(var(--accent))',
  },
  footerGrid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.9fr 0.9fr',
    gap: '40px',
    paddingBottom: '40px',
  },
  footerCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  footerLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'var(--font-serif)',
    fontSize: '1.5rem',
    fontWeight: '700',
  },
  footerBio: {
    fontSize: '0.9rem',
    opacity: 0.8,
    lineHeight: '1.6',
    maxWidth: '360px',
  },
  footerHeading: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.2rem',
    fontWeight: '600',
    borderBottom: '1.5px solid hsl(var(--primary-light))',
    paddingBottom: '8px',
    marginBottom: '4px',
  },
  footerText: {
    fontSize: '0.9rem',
    opacity: 0.85,
  },
  footerBottom: {
    borderTop: '1px solid hsl(var(--primary-light))',
    padding: '24px 0',
    fontSize: '0.82rem',
    opacity: 0.7,
  },
  footerBottomContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  toastCard: {
    position: 'fixed',
    bottom: '24px',
    left: '24px',
    backgroundColor: 'hsl(var(--primary))',
    color: '#fcfbf7',
    padding: '12px 24px',
    borderRadius: '12px',
    boxShadow: 'var(--shadow-lg)',
    zIndex: 2000,
    fontWeight: '600',
    fontSize: '0.92rem',
    border: '1px solid hsl(var(--primary-light))',
  },
  floatingCartBtn: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    backgroundColor: 'hsl(var(--primary))',
    color: 'hsl(var(--bg-white))',
    border: '1px solid hsl(var(--border) / 0.5)',
    borderRadius: '50%',
    width: '56px',
    height: '56px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-lg)',
    cursor: 'pointer',
    zIndex: 999,
  },
  floatingCartCount: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: 'hsl(var(--accent))',
    color: '#ffffff',
    fontSize: '0.72rem',
    fontWeight: '800',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
  },
  searchBarContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    maxWidth: '320px',
  },
  searchInput: {
    width: '100%',
    padding: '10px 16px 10px 40px',
    fontSize: '0.9rem',
    borderRadius: '24px',
    border: '1px solid hsl(var(--border))',
    backgroundColor: 'hsl(var(--bg-white))',
    color: 'hsl(var(--text-main))',
    outline: 'none',
    transition: 'var(--transition-smooth)',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: 'hsl(var(--text-muted))',
    pointerEvents: 'none',
  },
  searchClearBtn: {
    position: 'absolute',
    right: '12px',
    border: 'none',
    background: 'none',
    color: 'hsl(var(--text-muted))',
    cursor: 'pointer',
    fontSize: '0.85rem',
    padding: '4px',
  },
};

const styleMobileApp = `
  .floating-cart-hover {
    transition: var(--transition-smooth);
  }
  .floating-cart-hover:hover {
    transform: scale(1.08) translateY(-2px) !important;
    box-shadow: 0 10px 24px rgba(10, 29, 17, 0.18) !important;
  }
  .search-bar-container input:focus {
    border-color: hsl(var(--primary)) !important;
    box-shadow: 0 0 0 3px hsl(var(--primary-glow)) !important;
  }
  @media (max-width: 768px) {
    main {
      padding-bottom: 110px !important; /* Space for floating tab navigation */
    }
    .floating-cart-hover {
      bottom: 104px !important; /* Move floating cart button up */
    }
    .toast-card-wrapper {
      bottom: 104px !important; /* Move toast alerts up */
      left: 16px !important;
      right: 16px !important;
      text-align: center !important;
      font-size: 0.88rem !important;
      padding: 10px 20px !important;
      border-radius: 20px !important;
      box-shadow: 0 8px 24px rgba(10, 29, 17, 0.2) !important;
    }
    .container {
      padding: 0 16px !important;
    }
    .hero-card-mobile {
      margin: 16px 16px 8px !important;
      border-radius: 20px !important;
      overflow: hidden !important;
      border: 1.5px solid hsl(var(--border) / 0.65) !important;
      box-shadow: var(--shadow-md) !important;
      padding: 36px 16px 28px !important;
      min-height: 240px !important;
    }
    .hero-card-mobile video {
      border-radius: 20px !important;
    }
    .hero-title {
      font-size: 2rem !important;
    }
    .hero-description {
      font-size: 0.92rem !important;
      margin-bottom: 20px !important;
    }
    .category-chips-container {
      overflow-x: auto !important;
      flex-wrap: nowrap !important;
      padding-bottom: 8px !important;
      margin-left: -16px;
      margin-right: -16px;
      padding-left: 16px;
      padding-right: 16px;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .category-chips-container::-webkit-scrollbar {
      display: none;
    }
    .category-chips-container button {
      flex-shrink: 0 !important;
    }
    .search-bar-container {
      max-width: 100% !important;
      margin-top: 4px;
    }
    .products-grid-layout {
      grid-template-columns: repeat(2, 1fr) !important;
      gap: 12px !important;
    }
    .footer-bottom-container {
      flex-direction: column !important;
      gap: 24px !important;
    }
    .footer-grid-container {
      grid-template-columns: 1fr !important;
      gap: 32px !important;
    }
  }
  @media (max-width: 480px) {
    .drawer {
      max-width: 100% !important;
    }
  }
`;
if (typeof document !== 'undefined') {
  const sheet = document.createElement('style');
  sheet.innerText = styleMobileApp;
  document.head.appendChild(sheet);
}

export default App;
