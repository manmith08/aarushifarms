import React from 'react';
import { ArrowLeft, ShoppingCart, ShieldCheck, Check, Truck, Ban, Plus, Minus } from 'lucide-react';
import type { Product } from './ProductCard';
import type { FarmerProfile } from './FarmerShowcase';

interface ProductDetailProps {
  product: Product;
  grower: FarmerProfile | null;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  quantityInCart: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  backendUrl: string;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  grower,
  onBack,
  onAddToCart,
  quantityInCart,
  onUpdateQuantity,
  backendUrl,
}) => {
  const stockNumber = parseFloat(product.stock);
  const isOutOfStock = stockNumber <= 0;

  const resolveImageUrl = () => {
    if (!product.imageUrl) return null;
    if (product.imageUrl.startsWith('http')) return product.imageUrl;
    return `${backendUrl}${product.imageUrl}`;
  };

  const finalImageUrl = resolveImageUrl();

  return (
    <div className="container fade-in" style={styles.container}>
      {/* Back Button */}
      <button style={styles.backBtn} onClick={onBack}>
        <ArrowLeft size={18} />
        <span>Back to Market</span>
      </button>

      <div style={styles.detailGrid} className="product-detail-grid">
        {/* Left Column: Image */}
        <div style={styles.imageCol} className="product-detail-image-col">
          <div style={styles.imageCard} className="card-premium">
            {finalImageUrl ? (
              <img
                src={finalImageUrl}
                alt={product.name}
                style={styles.image}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800';
                }}
              />
            ) : (
              <div style={styles.placeholder}>
                <span style={styles.placeholderText}>{product.category}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Details */}
        <div style={styles.infoCol} className="product-detail-info-col">
          <span style={styles.categoryBadge}>{product.category}</span>
          <h1 style={styles.titleName} className="product-detail-title">{product.name}</h1>

          {/* Pricing Row */}
          <div style={styles.priceRow}>
            <span style={styles.currency}>₹</span>
            <span style={styles.priceVal}>{parseFloat(product.price).toFixed(2)}</span>
            <span style={styles.unitText}>/ {product.unit}</span>
          </div>

          {product.description && (
            <p style={styles.descriptionText}>
              {product.description}
            </p>
          )}

          {/* Associated Farmer Profile Card */}
          {grower && (
            <div style={styles.growerCard} className="card-premium">
              <div style={styles.growerHeader}>
                {grower.imageUrl ? (
                  <img
                    src={grower.imageUrl.startsWith('http') ? grower.imageUrl : `${backendUrl}${grower.imageUrl}`}
                    alt={grower.name}
                    style={styles.growerAvatar}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=100';
                    }}
                  />
                ) : (
                  <div style={styles.growerAvatarPlaceholder}>👨‍🌾</div>
                )}
                <div>
                  <span style={styles.growerLabel}>Grown with Care by</span>
                  <h4 style={styles.growerName}>{grower.name}</h4>
                  <p style={styles.growerMeta}>📍 {grower.location} • 🌾 {grower.landSize}</p>
                </div>
              </div>
              <p style={styles.growerBio}>{grower.bio}</p>
            </div>
          )}

          {/* Stock & Cart Action Section */}
          <div style={styles.actionSection} className="card-premium product-detail-action-card">
            <div style={styles.actionHeader}>
              <span style={styles.stockStatus}>
                {isOutOfStock ? (
                  <span style={{ color: 'hsl(340 85% 45%)', fontWeight: 'bold' }}>❌ Out of Stock</span>
                ) : (
                  <span style={{ color: 'hsl(140 45% 20%)', fontWeight: 'bold' }}>
                    🟢 In Stock ({stockNumber} {product.unit} available)
                  </span>
                )}
              </span>
            </div>

            <div style={styles.actionControls}>
              {isOutOfStock ? (
                <button style={styles.disabledBtn} disabled>
                  <Ban size={18} />
                  Currently Unavailable
                </button>
              ) : quantityInCart > 0 ? (
                <div style={styles.quantityWidget}>
                  <button
                    type="button"
                    style={styles.qtyBtn}
                    onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={styles.qtyVal}>{quantityInCart}</span>
                  <button
                    type="button"
                    style={styles.qtyBtn}
                    onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                  >
                    <Plus size={16} />
                  </button>
                  <span style={styles.inCartLabel}>In Basket</span>
                </div>
              ) : (
                <button style={styles.addToCartBtn} className="product-detail-add-btn" onClick={() => onAddToCart(product)}>
                  <ShoppingCart size={18} />
                  Add to Basket
                </button>
              )}
            </div>
          </div>

          {/* Luxury trust guarantees */}
          <div style={styles.trustGrid} className="product-detail-trust-grid">
            <div style={styles.trustItem}>
              <ShieldCheck size={18} color="hsl(var(--accent))" />
              <div>
                <h4 style={styles.trustTitle}>100% Organically Grown</h4>
                <p style={styles.trustDesc}>No pesticides, synthetic fertilizers, or harmful chemicals.</p>
              </div>
            </div>

            <div style={styles.trustItem}>
              <Check size={18} color="hsl(var(--accent))" />
              <div>
                <h4 style={styles.trustTitle}>Handpicked & Sorted</h4>
                <p style={styles.trustDesc}>Harvested at peak ripeness and hand-checked for exceptional quality.</p>
              </div>
            </div>

            <div style={styles.trustItem}>
              <Truck size={18} color="hsl(var(--accent))" />
              <div>
                <h4 style={styles.trustTitle}>Fresh Farm Delivery</h4>
                <p style={styles.trustDesc}>Quick transport from the fields directly to your home doorstep.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    paddingTop: '40px',
    paddingBottom: '80px',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'none',
    cursor: 'pointer',
    color: 'hsl(var(--text-muted))',
    fontSize: '0.92rem',
    fontWeight: '600',
    marginBottom: '32px',
    padding: '8px 12px',
    borderRadius: '6px',
    backgroundColor: 'hsl(var(--bg-white))',
    border: '1px solid hsl(var(--border) / 0.5)',
    boxShadow: 'var(--shadow-sm)',
    transition: 'var(--transition-smooth)',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.1fr',
    gap: '50px',
    alignItems: 'start',
  },
  imageCol: {
    width: '100%',
  },
  imageCard: {
    width: '100%',
    borderRadius: '16px',
    overflow: 'hidden',
    backgroundColor: 'hsl(var(--bg-white))',
    border: '1px solid hsl(var(--border))',
    boxShadow: 'var(--shadow-md)',
  },
  image: {
    width: '100%',
    height: 'auto',
    display: 'block',
    maxHeight: '500px',
    objectFit: 'contain',
  },
  placeholder: {
    height: '400px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, hsl(var(--primary-glow)) 0%, hsl(var(--accent-glow)) 100%)',
  },
  placeholderText: {
    fontFamily: 'var(--font-serif)',
    fontSize: '2rem',
    fontWeight: 'bold',
    opacity: 0.3,
    color: 'hsl(var(--primary))',
    textTransform: 'uppercase',
    letterSpacing: '4px',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  categoryBadge: {
    alignSelf: 'start',
    backgroundColor: 'hsl(var(--primary-glow))',
    color: 'hsl(var(--primary))',
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '0.78rem',
    fontWeight: '700',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    border: '1px solid hsl(var(--primary) / 0.08)',
  },
  titleName: {
    fontFamily: 'var(--font-serif)',
    fontSize: '2.8rem',
    color: 'hsl(var(--primary))',
    fontWeight: '700',
    lineHeight: '1.15',
  },
  priceRow: {
    display: 'flex',
    alignItems: 'baseline',
    margin: '8px 0',
  },
  currency: {
    fontFamily: 'var(--font-sans)',
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
    marginRight: '3px',
  },
  priceVal: {
    fontFamily: 'var(--font-sans)',
    fontSize: '2.4rem',
    fontWeight: '800',
    color: 'hsl(var(--primary))',
  },
  unitText: {
    fontFamily: 'var(--font-sans)',
    fontSize: '1.1rem',
    color: 'hsl(var(--text-muted))',
    marginLeft: '6px',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: '1.02rem',
    lineHeight: '1.7',
    color: 'hsl(var(--text-main))',
    marginBottom: '16px',
  },
  actionSection: {
    padding: '24px',
    borderRadius: '12px',
    backgroundColor: 'hsl(var(--bg-white))',
    border: '1px solid hsl(var(--border))',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    boxShadow: 'var(--shadow-sm)',
    marginBottom: '16px',
  },
  actionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockStatus: {
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  actionControls: {
    display: 'flex',
  },
  addToCartBtn: {
    width: '100%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    backgroundColor: 'hsl(var(--primary))',
    color: 'hsl(var(--bg-white))',
    border: 'none',
    borderRadius: '8px',
    padding: '16px',
    fontWeight: '700',
    fontSize: '1.05rem',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    boxShadow: '0 4px 14px hsl(var(--primary) / 0.15)',
  },
  disabledBtn: {
    width: '100%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    backgroundColor: 'hsl(var(--text-muted) / 0.1)',
    color: 'hsl(var(--text-muted))',
    border: 'none',
    borderRadius: '8px',
    padding: '16px',
    fontWeight: '700',
    fontSize: '1.05rem',
    cursor: 'not-allowed',
  },
  quantityWidget: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    width: '100%',
  },
  qtyBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '8px',
    border: '1.5px solid hsl(var(--primary))',
    backgroundColor: 'hsl(var(--bg-white))',
    color: 'hsl(var(--primary))',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)',
  },
  qtyVal: {
    fontSize: '1.3rem',
    fontWeight: '800',
    color: 'hsl(var(--primary))',
    minWidth: '28px',
    textAlign: 'center',
  },
  inCartLabel: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'hsl(var(--text-muted))',
    marginLeft: '8px',
  },
  trustGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    borderTop: '1px solid hsl(var(--border) / 0.7)',
    paddingTop: '28px',
    marginTop: '12px',
  },
  trustItem: {
    display: 'flex',
    alignItems: 'start',
    gap: '16px',
  },
  trustTitle: {
    fontSize: '0.98rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
    marginBottom: '2px',
  },
  trustDesc: {
    fontSize: '0.85rem',
    color: 'hsl(var(--text-muted))',
    lineHeight: '1.4',
  },
  growerCard: {
    padding: '20px',
    borderRadius: '12px',
    backgroundColor: 'hsl(var(--primary-glow) / 0.25)',
    border: '1px solid hsl(var(--border) / 0.6)',
    marginBottom: '20px',
  },
  growerHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '12px',
  },
  growerAvatar: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '1.5px solid hsl(var(--border))',
    boxShadow: 'var(--shadow-sm)',
  },
  growerAvatarPlaceholder: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: 'hsl(var(--primary-glow))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    border: '1.5px solid hsl(var(--border))',
  },
  growerLabel: {
    fontSize: '0.72rem',
    fontWeight: '700',
    color: 'hsl(var(--accent))',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    display: 'block',
  },
  growerName: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
    lineHeight: '1.2',
  },
  growerMeta: {
    fontSize: '0.8rem',
    color: 'hsl(var(--text-muted))',
    marginTop: '2px',
  },
  growerBio: {
    fontSize: '0.88rem',
    color: 'hsl(var(--text-main))',
    lineHeight: '1.5',
    opacity: 0.9,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
};

// CSS media query injected for mobile responsiveness
if (typeof document !== 'undefined') {
  const detailStyles = `
    @media (max-width: 992px) {
      /* Tablet/Mobile View overrides */
      .product-detail-grid {
        grid-template-columns: 1fr !important;
        gap: 32px !important;
      }
      .product-detail-title {
        font-size: 2.2rem !important;
      }
    }
    @media (max-width: 768px) {
      .product-detail-title {
        font-size: 1.8rem !important;
      }
      .product-detail-action-card {
        padding: 16px !important;
      }
      .product-detail-trust-grid {
        padding-top: 20px !important;
        margin-top: 8px !important;
        gap: 16px !important;
      }
    }
    .backBtn:hover {
      background-color: hsl(var(--primary-glow)) !important;
      color: hsl(var(--primary)) !important;
      border-color: hsl(var(--primary) / 0.15) !important;
    }
    .product-detail-add-btn:hover {
      background-color: hsl(var(--primary-light)) !important;
      transform: translateY(-2px) !important;
    }
  `;
  const sheet = document.createElement('style');
  sheet.innerText = detailStyles;
  document.head.appendChild(sheet);
}
