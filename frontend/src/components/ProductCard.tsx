import React from 'react';
import { ShoppingCart, Ban, Plus, Minus } from 'lucide-react';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  unit: string;
  category: string;
  imageUrl: string | null;
  stock: string;
  farmerId?: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  quantityInCart: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  backendUrl: string;
  onCardPress?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  quantityInCart,
  onUpdateQuantity,
  backendUrl,
  onCardPress,
}) => {
  const stockNumber = parseFloat(product.stock);
  const isOutOfStock = stockNumber <= 0;

  // Resolve absolute image url if it's stored relatively from the backend
  const resolveImageUrl = () => {
    if (!product.imageUrl) return null;
    if (product.imageUrl.startsWith('http')) return product.imageUrl;
    return `${backendUrl}${product.imageUrl}`;
  };

  const finalImageUrl = resolveImageUrl();

  // Category luxury styling mapping
  const getCategoryColor = () => {
    switch (product.category.toLowerCase()) {
      case 'fruits':
        return { bg: 'hsl(38 86% 45% / 0.08)', text: 'hsl(38 86% 42%)' };
      case 'vegetables':
        return { bg: 'hsl(140 45% 10% / 0.08)', text: 'hsl(140 45% 12%)' };
      default:
        return { bg: 'hsl(210 10% 44% / 0.08)', text: 'hsl(210 10% 35%)' };
    }
  };

  const catStyle = getCategoryColor();

  return (
    <div className="card-premium" style={styles.card} onClick={() => onCardPress?.(product)}>
      {/* Product Image and Label Overlay */}
      <div style={styles.imageWrapper}>
        <div style={styles.imageContainer} className="product-card-image-container">
          {finalImageUrl ? (
            <img
              src={finalImageUrl}
              alt={product.name}
              style={styles.image}
              className="product-card-image"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600';
              }}
            />
          ) : (
            <div style={styles.imagePlaceholder}>
              <span style={styles.placeholderLabel}>{product.category}</span>
            </div>
          )}
        </div>
        <span
          className="product-card-category-badge"
          style={{
            ...styles.categoryBadge,
            backgroundColor: catStyle.bg,
            color: catStyle.text,
          }}
        >
          {product.category}
        </span>
      </div>

      {/* Product Content Details */}
      <div style={styles.content} className="product-card-content">
        <h3 style={styles.title} className="product-card-title">{product.name}</h3>
        {product.description && (
          <p style={styles.description} className="product-card-description">{product.description}</p>
        )}
        
        <div style={styles.footer} className="product-card-footer">
          <div>
            <div style={styles.priceContainer}>
              <span style={styles.currency}>₹</span>
              <span style={styles.price} className="product-card-price-value">{parseFloat(product.price).toFixed(2)}</span>
              <span style={styles.unit}>/{product.unit}</span>
            </div>
          </div>

          {isOutOfStock ? (
            <button style={styles.outOfStockBtn} disabled>
              <Ban size={14} />
              Out of stock
            </button>
          ) : quantityInCart > 0 ? (
            <div style={styles.quantityContainer} className="product-card-quantity-container" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                style={styles.cardQtyBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(product.id, quantityInCart - 1);
                }}
              >
                <Minus size={12} />
              </button>
              <span style={styles.cardQtyText}>{quantityInCart}</span>
              <button
                type="button"
                style={styles.cardQtyBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateQuantity(product.id, quantityInCart + 1);
                }}
              >
                <Plus size={12} />
              </button>
            </div>
          ) : (
            <button
              style={styles.addBtn}
              className="product-card-add-btn"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
            >
              <ShoppingCart size={14} />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    borderRadius: '12px',
    border: '1px solid hsl(var(--border) / 0.75)',
    cursor: 'pointer',
  },
  imageWrapper: {
    position: 'relative',
    overflow: 'hidden',
    width: '100%',
  },
  imageContainer: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: 'hsl(var(--bg-warm))',
  },
  image: {
    width: '100%',
    height: 'auto',
    display: 'block',
    transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, hsl(var(--primary-glow)) 0%, hsl(var(--accent-glow)) 100%)',
  },
  placeholderLabel: {
    fontFamily: 'var(--font-serif)',
    fontWeight: 'bold',
    fontSize: '1.4rem',
    opacity: 0.3,
    color: 'hsl(var(--primary))',
    textTransform: 'uppercase',
    letterSpacing: '3px',
  },
  categoryBadge: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    padding: '4px 10px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  content: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  title: {
    fontFamily: 'var(--font-sans)',
    fontSize: '1.15rem',
    fontWeight: '700',
    color: 'hsl(var(--text-main))',
    marginBottom: '8px',
  },
  description: {
    fontSize: '0.85rem',
    color: 'hsl(var(--text-muted))',
    marginBottom: '24px',
    flexGrow: 1,
    lineHeight: '1.5',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTop: '1px solid hsl(var(--border) / 0.5)',
    paddingTop: '20px',
    marginTop: 'auto',
  },
  priceContainer: {
    display: 'flex',
    alignItems: 'baseline',
  },
  currency: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
    marginRight: '2px',
  },
  price: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'hsl(var(--primary))',
  },
  unit: {
    fontSize: '0.78rem',
    color: 'hsl(var(--text-muted))',
    marginLeft: '2px',
    fontWeight: '500',
  },
  addBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'hsl(var(--primary))',
    color: 'hsl(var(--bg-white))',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 18px',
    fontSize: '0.82rem',
    fontWeight: '700',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
    boxShadow: '0 4px 10px hsl(var(--primary) / 0.1)',
  },
  outOfStockBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'hsl(var(--text-muted) / 0.08)',
    color: 'hsl(var(--text-muted))',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 18px',
    fontSize: '0.82rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    cursor: 'not-allowed',
  },
  quantityContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    border: '1.5px solid hsl(var(--primary))',
    borderRadius: '6px',
    padding: '6px 12px',
    backgroundColor: 'hsl(var(--bg-white))',
  },
  cardQtyBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(var(--primary))',
    display: 'flex',
    alignItems: 'center',
    padding: '2px',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
  },
  cardQtyText: {
    fontSize: '0.92rem',
    fontWeight: '800',
    color: 'hsl(var(--primary))',
    minWidth: '16px',
    textAlign: 'center',
  },
};

// Image zoom effect CSS rules injected dynamically
if (typeof document !== 'undefined') {
  const cardHoverStyles = `
    .card-premium:hover .product-card-image {
      transform: scale(1.08) !important;
    }
    .card-premium:hover {
      border-color: hsl(var(--primary) / 0.25) !important;
    }
    @media (max-width: 768px) {
      /* Reduce padding inside product card content */
      .product-card-content {
        padding: 12px 10px !important;
      }
      /* Hide description to keep grid cards neat and align them side-by-side */
      .product-card-description {
        display: none !important;
      }
      /* Title sizes */
      .product-card-title {
        font-size: 0.95rem !important;
        margin-bottom: 4px !important;
      }
      /* Price tag text */
      .product-card-price-value {
        font-size: 1.15rem !important;
      }
      /* Inline quantity controls sizing - full width for easy tap */
      .product-card-quantity-container {
        width: 100% !important;
        justify-content: space-between !important;
        padding: 6px 12px !important;
        box-sizing: border-box !important;
        border-radius: 6px !important;
      }
      /* Add to cart button padding - full width */
      .product-card-add-btn {
        width: 100% !important;
        justify-content: center !important;
        padding: 8px 10px !important;
        font-size: 0.8rem !important;
        border-radius: 6px !important;
      }
      /* Footer spacing - stack vertically to avoid squeeze */
      .product-card-footer {
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 8px !important;
        padding-top: 8px !important;
        margin-top: 8px !important;
      }
      /* Reduce category badge top overlay */
      .product-card-category-badge {
        top: 10px !important;
        left: 10px !important;
        padding: 2px 6px !important;
        font-size: 0.6rem !important;
      }
      /* Enforce uniform squares for images in the grid */
      .product-card-image-container {
        aspect-ratio: 1 / 1 !important;
        height: auto !important;
      }
      .product-card-image {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
      }
    }
  `;
  const sheet = document.createElement('style');
  sheet.innerText = cardHoverStyles;
  document.head.appendChild(sheet);
}
