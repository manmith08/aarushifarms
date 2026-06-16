import React from 'react';
import { Sprout, ShoppingBag, BookOpen, Lock, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  activeTab: 'shop' | 'story' | 'admin';
  setActiveTab: (tab: 'shop' | 'story' | 'admin') => void;
  cartCount: number;
  onCartClick: () => void;
  isAdmin: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  onCartClick,
  isAdmin,
}) => {
  return (
    <>
      <header style={styles.header}>
        <div className="container" style={styles.container}>
          {/* Brand Luxury Logo */}
          <div style={styles.logo} onClick={() => setActiveTab('shop')}>
            <div style={styles.logoIcon}>
              <img src="/logo.png" alt="Aarushi Farms Logo" style={styles.logoImage} />
            </div>
            <span style={styles.logoText} className="nav-logo-text">AARUSHI FARMS</span>
          </div>

          {/* Modern Minimalist Navigation (Desktop Only) */}
          <nav style={styles.nav} className="desktop-only">
            <button
              style={{
                ...styles.navButton,
                ...(activeTab === 'shop' ? styles.navButtonActive : {}),
              }}
              onClick={() => setActiveTab('shop')}
            >
              <Sprout size={16} />
              The Market
              {activeTab === 'shop' && <span style={styles.activeIndicator} />}
            </button>
            
            <button
              style={{
                ...styles.navButton,
                ...(activeTab === 'story' ? styles.navButtonActive : {}),
              }}
              onClick={() => setActiveTab('story')}
            >
              <BookOpen size={16} />
              Our Heritage
              {activeTab === 'story' && <span style={styles.activeIndicator} />}
            </button>

            <button
              style={{
                ...styles.navButton,
                ...(activeTab === 'admin' ? styles.navButtonActive : {}),
              }}
              onClick={() => setActiveTab('admin')}
            >
              {isAdmin ? (
                <>
                  <ShieldCheck size={16} color="hsl(var(--accent))" />
                  Console
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Portal
                </>
              )}
              {activeTab === 'admin' && <span style={styles.activeIndicator} />}
            </button>
          </nav>

          {/* Gilded Basket Button (Desktop Only) */}
          <button style={styles.cartButton} onClick={onCartClick} className="desktop-only">
            <div style={styles.cartIconWrapper}>
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="fade-in" style={styles.cartBadge}>
                  {cartCount}
                </span>
              )}
            </div>
            <span style={styles.cartText}>Basket</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Navigation (Mobile Only) */}
      <nav className="mobile-only-navbar">
        <button
          className={`mobile-tab-btn ${activeTab === 'shop' ? 'active' : ''}`}
          onClick={() => setActiveTab('shop')}
        >
          <Sprout size={20} />
          <span className="mobile-tab-label">Market</span>
        </button>

        <button
          className={`mobile-tab-btn ${activeTab === 'story' ? 'active' : ''}`}
          onClick={() => setActiveTab('story')}
        >
          <BookOpen size={20} />
          <span className="mobile-tab-label">Heritage</span>
        </button>

        <button
          className={`mobile-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
          onClick={() => setActiveTab('admin')}
        >
          {isAdmin ? (
            <ShieldCheck size={20} />
          ) : (
            <Lock size={20} />
          )}
          <span className="mobile-tab-label">{isAdmin ? 'Console' : 'Portal'}</span>
        </button>

        <button
          className="mobile-tab-btn"
          onClick={onCartClick}
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="fade-in mobile-cart-badge">
                {cartCount}
              </span>
            )}
          </div>
          <span className="mobile-tab-label">Basket</span>
        </button>
      </nav>
    </>
  );
};

const styles: Record<string, React.CSSProperties> = {
  header: {
    backgroundColor: 'rgba(250, 249, 245, 0.8)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid hsl(var(--border) / 0.6)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    padding: '20px 0',
    transition: 'var(--transition-smooth)',
  },
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
  },
  logoIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    height: '40px',
    width: 'auto',
    objectFit: 'contain',
  },
  logoText: {
    fontFamily: 'var(--font-sans)',
    fontSize: '1.1rem',
    fontWeight: '800',
    letterSpacing: '0.12em',
    color: 'hsl(var(--primary))',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  navButton: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 4px',
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.88rem',
    fontWeight: '600',
    letterSpacing: '0.04em',
    color: 'hsl(var(--text-muted))',
    cursor: 'pointer',
    textTransform: 'uppercase',
    transition: 'var(--transition-smooth)',
  },
  navButtonActive: {
    color: 'hsl(var(--primary))',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: '-4px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '4px',
    height: '4px',
    borderRadius: '50%',
    backgroundColor: 'hsl(var(--accent))',
  },
  cartButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'hsl(var(--primary))',
    color: 'hsl(var(--bg-white))',
    border: 'none',
    borderRadius: '4px',
    padding: '10px 18px',
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    boxShadow: '0 4px 12px hsl(var(--primary) / 0.12)',
  },
  cartIconWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    backgroundColor: 'hsl(var(--accent))',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: '800',
    borderRadius: '50%',
    width: '16px',
    height: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  cartText: {
    display: 'inline',
  },
  bottomNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '66px',
    backgroundColor: 'rgba(250, 249, 245, 0.96)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop: '1px solid hsl(var(--border) / 0.85)',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 999,
    paddingBottom: 'safe-area-inset-bottom',
    boxShadow: '0 -4px 16px rgba(10, 29, 17, 0.04)',
  },
  bottomTabButton: {
    background: 'none',
    border: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    color: 'hsl(var(--text-muted))',
    cursor: 'pointer',
    fontSize: '0.68rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    padding: '8px 4px',
    flex: 1,
    transition: 'var(--transition-smooth)',
  },
  bottomTabButtonActive: {
    color: 'hsl(var(--primary))',
  },
  bottomTabLabel: {
    marginTop: '2px',
  },
  bottomCartBadge: {
    position: 'absolute',
    top: '-6px',
    right: '-12px',
    backgroundColor: 'hsl(var(--accent))',
    color: '#ffffff',
    fontSize: '0.62rem',
    fontWeight: '800',
    borderRadius: '50%',
    width: '15px',
    height: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
};

const navbarMediaStyles = `
  @media (max-width: 768px) {
    .desktop-only {
      display: none !important;
    }
    .mobile-only-navbar {
      display: flex !important;
      position: fixed !important;
      bottom: 20px !important;
      left: 16px !important;
      right: 16px !important;
      height: 68px !important;
      background: rgba(10, 29, 17, 0.96) !important; /* Luxury deep forest green */
      backdrop-filter: blur(20px) !important;
      -webkit-backdrop-filter: blur(20px) !important;
      border: 1px solid rgba(217, 119, 6, 0.25) !important; /* Subtle gold border tint */
      border-radius: 20px !important;
      box-shadow: 0 12px 36px rgba(10, 29, 17, 0.25) !important;
      z-index: 9999 !important;
      justify-content: space-around !important;
      align-items: center !important;
      padding: 0 12px !important;
      box-sizing: border-box !important;
    }
    .mobile-tab-btn {
      background: none !important;
      border: none !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 3px !important;
      color: rgba(250, 249, 245, 0.6) !important; /* Soft warm cream */
      cursor: pointer !important;
      font-size: 0.65rem !important;
      font-weight: 700 !important;
      text-transform: uppercase !important;
      letter-spacing: 0.05em !important;
      padding: 8px 4px !important;
      flex: 1 !important;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
      position: relative !important;
    }
    .mobile-tab-btn.active {
      color: hsl(var(--accent)) !important; /* Liquid Gold active state */
      transform: translateY(-2px) !important;
    }
    .mobile-tab-btn.active::after {
      content: '' !important;
      position: absolute !important;
      bottom: 2px !important;
      width: 4px !important;
      height: 4px !important;
      border-radius: 50% !important;
      background-color: hsl(var(--accent)) !important;
    }
    .mobile-tab-label {
      margin-top: 1px !important;
      font-size: 0.65rem !important;
    }
    .mobile-cart-badge {
      position: absolute !important;
      top: -8px !important;
      right: -14px !important;
      background-color: hsl(var(--accent)) !important;
      color: #ffffff !important;
      font-size: 0.62rem !important;
      font-weight: 800 !important;
      border-radius: 50% !important;
      width: 16px !important;
      height: 16px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2) !important;
      border: 1px solid rgba(10, 29, 17, 0.96) !important;
    }
    .nav-logo-text {
      font-size: 0.95rem !important;
      letter-spacing: 0.08em !important;
    }
    header[style*="padding: 20px 0"] {
      padding: 12px 0 !important;
    }
  }
  @media (min-width: 769px) {
    .mobile-only-navbar {
      display: none !important;
    }
  }
`;
if (typeof document !== 'undefined') {
  const sheet = document.createElement('style');
  sheet.innerText = navbarMediaStyles;
  document.head.appendChild(sheet);
}
