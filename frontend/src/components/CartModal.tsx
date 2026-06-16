import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, Send, ShoppingBag } from 'lucide-react';
import type { Product } from './ProductCard';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  backendUrl: string;
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  backendUrl,
}) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const resolveImageUrl = (imageUrl: string | null) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${backendUrl}${imageUrl}`;
  };

  if (!isOpen) return null;

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!name.trim() || !address.trim() || !deliveryDate) {
      setError('Please fill out Name, Address, and preferred Delivery Date.');
      return;
    }
    setError('');

    const subtotal = calculateSubtotal();
    
    // Compile WhatsApp message
    let message = `*🌾 New Order from Aarushi Farms 🌾*\n\n`;
    message += `*Customer Details:*\n`;
    message += `👤 Name: ${name.trim()}\n`;
    message += `📍 Address: ${address.trim()}\n`;
    message += `📅 Preferred Date: ${deliveryDate}\n`;
    if (notes.trim()) {
      message += `📝 Note: ${notes.trim()}\n`;
    }
    message += `\n*🛒 Basket Items:*\n`;
    
    cart.forEach((item, index) => {
      const itemPrice = parseFloat(item.product.price);
      const itemTotal = itemPrice * item.quantity;
      message += `${index + 1}. *${item.product.name}* (${item.quantity} ${item.product.unit}) - ₹${itemTotal.toFixed(2)}\n`;
    });
    
    message += `\n*━━━━━━━━━━━━━━━━━━━*\n`;
    message += `*💰 Total Amount:* ₹${subtotal.toFixed(2)}\n`;
    message += `*━━━━━━━━━━━━━━━━━━━*\n\n`;
    message += `Please confirm availability and dispatch options! Thank you.`;

    // Target Phone: 8374852386. Format with Indian country code: 91
    const targetPhone = '918374852386';
    const encodedText = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${targetPhone}?text=${encodedText}`;

    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div className="overlay" onClick={onClose} />

      {/* Drawer */}
      <div className="drawer" style={styles.drawer}>
        <div className="mobile-drag-handle" />
        {/* Header */}
        <div style={styles.header} className="drawer-header">
          <div style={styles.headerTitle}>
            <ShoppingBag size={22} color="hsl(var(--primary))" />
            <h2 style={styles.titleText}>Your Basket</h2>
            <span style={styles.itemCount}>({cart.length} items)</span>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Content Area */}
        <div style={styles.content} className="drawer-content">
          {cart.length === 0 ? (
            <div style={styles.emptyContainer}>
              <ShoppingBag size={64} style={styles.emptyIcon} />
              <p style={styles.emptyText}>Your basket is currently empty.</p>
              <button className="btn-primary" onClick={onClose}>
                Start Shopping
              </button>
            </div>
          ) : (
            <>
              {/* Cart List */}
              <div style={styles.itemsList}>
                {cart.map((item) => {
                  const price = parseFloat(item.product.price);
                  return (
                    <div key={item.product.id} style={styles.cartItem}>
                      {/* Product Thumbnail */}
                      <div style={styles.itemImageContainer}>
                        {item.product.imageUrl ? (
                          <img
                            src={resolveImageUrl(item.product.imageUrl) || ''}
                            alt={item.product.name}
                            style={styles.itemImage}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=100';
                            }}
                          />
                        ) : (
                          <div style={styles.itemPlaceholder}>
                            <ShoppingBag size={14} color="hsl(var(--primary) / 0.5)" />
                          </div>
                        )}
                      </div>

                      <div style={styles.itemInfo}>
                        <h4 style={styles.itemName}>{item.product.name}</h4>
                        <span style={styles.itemPriceDetail}>
                          ₹{price.toFixed(2)} / {item.product.unit}
                        </span>
                      </div>
                      
                      {/* Quantity Controller */}
                      <div style={styles.quantityControls}>
                        <button
                          style={styles.quantityBtn}
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={styles.quantityNumber}>{item.quantity}</span>
                        <button
                          style={styles.quantityBtn}
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Total and Trash */}
                      <div style={styles.itemRight}>
                        <span style={styles.itemTotal}>
                          ₹{(price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          style={styles.deleteBtn}
                          onClick={() => onRemoveItem(item.product.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} style={styles.form}>
                <h3 style={styles.formTitle} className="drawer-form-title">Delivery Information</h3>
                
                {error && <div style={styles.errorAlert}>{error}</div>}

                <div style={styles.formGroup}>
                  <label style={styles.label}>Your Name</label>
                  <input
                    type="text"
                    className="input-premium"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Delivery Address</label>
                  <textarea
                    className="input-premium"
                    style={styles.textarea}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Provide your building, street, area, city, pincode"
                    required
                    rows={2}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Preferred Delivery Date</label>
                  <input
                    type="date"
                    className="input-premium"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Special Instructions (Optional)</label>
                  <input
                    type="text"
                    className="input-premium"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Leave with security, call before arrival"
                  />
                </div>

                {/* Bill summary and checkout */}
                <div style={styles.summaryBox} className="drawer-summary-box">
                  <div style={styles.summaryRow}>
                    <span>Subtotal</span>
                    <span style={styles.summaryPrice}>₹{calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Delivery Fee</span>
                    <span style={styles.freeBadge}>FREE</span>
                  </div>
                  <div style={styles.totalDivider} />
                  <div style={styles.totalRow}>
                    <span>Grand Total</span>
                    <span style={styles.grandPrice}>₹{calculateSubtotal().toFixed(2)}</span>
                  </div>
                </div>

                <button type="submit" style={styles.checkoutBtn} className="cart-whatsapp-checkout-btn">
                  <Send size={18} />
                  Send Order via WhatsApp
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
};

const styles: Record<string, React.CSSProperties> = {
  drawer: {
    height: '100%',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid hsl(var(--border))',
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  titleText: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.4rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
  },
  itemCount: {
    fontSize: '0.85rem',
    color: 'hsl(var(--text-muted))',
    fontWeight: '500',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(var(--text-muted))',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    overflowY: 'auto',
    padding: '24px',
    gap: '24px',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '40px 0',
    textAlign: 'center',
  },
  emptyIcon: {
    color: 'hsl(var(--primary-light) / 0.25)',
    marginBottom: '20px',
  },
  emptyText: {
    fontSize: '1rem',
    color: 'hsl(var(--text-muted))',
    marginBottom: '24px',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxHeight: '260px',
    overflowY: 'auto',
    borderBottom: '1px solid hsl(var(--border))',
    paddingBottom: '16px',
    flexShrink: 0,
  },
  cartItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid hsl(var(--border))',
    backgroundColor: 'hsl(var(--bg-warm) / 0.1)',
  },
  itemImageContainer: {
    width: '44px',
    height: '44px',
    borderRadius: '6px',
    overflow: 'hidden',
    border: '1px solid hsl(var(--border) / 0.6)',
    backgroundColor: 'hsl(var(--bg-warm))',
    flexShrink: 0,
    marginRight: '12px',
  },
  itemImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  itemPlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'hsl(var(--primary-glow))',
  },
  itemInfo: {
    flex: 1.5,
  },
  itemName: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'hsl(var(--text-main))',
  },
  itemPriceDetail: {
    fontSize: '0.78rem',
    color: 'hsl(var(--text-muted))',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    padding: '4px',
    backgroundColor: 'hsl(var(--bg-white))',
  },
  quantityBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(var(--text-muted))',
    display: 'flex',
    alignItems: 'center',
    padding: '2px',
  },
  quantityNumber: {
    fontSize: '0.88rem',
    fontWeight: '700',
    minWidth: '16px',
    textAlign: 'center',
  },
  itemRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    justifyContent: 'flex-end',
  },
  itemTotal: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(340 85% 60%)',
    display: 'flex',
    alignItems: 'center',
    padding: '4px',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'hsl(var(--primary))',
    borderBottom: '1px solid hsl(var(--border))',
    paddingBottom: '8px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'hsl(var(--text-muted))',
  },
  textarea: {
    fontFamily: 'inherit',
    resize: 'none',
  },
  errorAlert: {
    backgroundColor: 'hsl(340 85% 95%)',
    color: 'hsl(340 85% 45%)',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  summaryBox: {
    backgroundColor: 'hsl(var(--bg-warm) / 0.5)',
    border: '1px solid hsl(var(--border))',
    borderRadius: '12px',
    padding: '16px',
    marginTop: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    color: 'hsl(var(--text-muted))',
  },
  summaryPrice: {
    fontWeight: '600',
    color: 'hsl(var(--text-main))',
  },
  freeBadge: {
    fontWeight: '700',
    color: 'hsl(var(--primary))',
  },
  totalDivider: {
    height: '1px',
    backgroundColor: 'hsl(var(--border))',
    margin: '4px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '1rem',
    fontWeight: '700',
    color: 'hsl(var(--text-main))',
  },
  grandPrice: {
    fontSize: '1.2rem',
    color: 'hsl(var(--primary))',
    fontWeight: '850',
  },
  checkoutBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#25D366', /* Brand WhatsApp Green */
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(37, 211, 102, 0.25)',
    transition: 'var(--transition-smooth)',
  },
};
if (typeof document !== 'undefined') {
  const whatsappStyleOverride = `
    .cart-whatsapp-checkout-btn:hover {
      background-color: #20ba56 !important;
      transform: translateY(-2px) !important;
      box-shadow: 0 6px 16px rgba(37, 211, 102, 0.35) !important;
    }
    @media (max-width: 768px) {
      /* Reduce padding inside drawer content on mobile with extra bottom pad to clear safe area/keyboard */
      .drawer-content {
        padding: 16px 16px 90px 16px !important;
        gap: 16px !important;
      }
      /* Reduce header padding */
      .drawer-header {
        padding: 14px 16px !important;
      }
      /* Adjust delivery title styling */
      .drawer-form-title {
        font-size: 0.98rem !important;
        padding-bottom: 6px !important;
      }
      /* Reduce bill summary padding */
      .drawer-summary-box {
        padding: 12px !important;
      }
    }
  `;
  const sheet = document.createElement('style');
  sheet.innerText = whatsappStyleOverride;
  document.head.appendChild(sheet);
}
