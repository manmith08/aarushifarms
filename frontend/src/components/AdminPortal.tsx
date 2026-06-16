import React, { useState, useEffect } from 'react';
import { Lock, Plus, Trash2, Edit2, ShieldAlert, Check, RefreshCw, Upload, Image as ImageIcon, Video } from 'lucide-react';
import type { Product } from './ProductCard';
import type { FarmerProfile } from './FarmerShowcase';

interface AdminPortalProps {
  backendUrl: string;
  products: Product[];
  farmers: FarmerProfile[];
  farmerProfile: FarmerProfile | null;
  onRefreshData: () => void;
  token: string | null;
  setToken: (token: string | null) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  backendUrl,
  products,
  farmers,
  farmerProfile,
  onRefreshData,
  token,
  setToken,
}) => {
  const resolveImageUrl = (path: string | null) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${backendUrl}${path}`;
  };

  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'profile'>('products');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Add Product Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('kg');
  const [prodCategory, setProdCategory] = useState('Vegetables');
  const [prodDesc, setProdDesc] = useState('');
  const [prodStock, setProdStock] = useState('100');
  const [prodImage, setProdImage] = useState<File | null>(null);
  const [prodFarmerId, setProdFarmerId] = useState<number>(1);

  // Edit Profile Form State
  const [farmName, setFarmName] = useState('');
  const [farmBio, setFarmBio] = useState('');
  const [farmLoc, setFarmLoc] = useState('');
  const [farmLandSize, setFarmLandSize] = useState('');
  const [farmSoilType, setFarmSoilType] = useState('');
  const [farmWater, setFarmWater] = useState('');
  const [farmCrops, setFarmCrops] = useState('');
  const [farmPhoto, setFarmPhoto] = useState<File | null>(null);
  const [landPhoto, setLandPhoto] = useState<File | null>(null);
  const [farmVideo, setFarmVideo] = useState<File | null>(null);

  // Populates profile fields when farmerProfile loads
  useEffect(() => {
    if (farmerProfile) {
      setFarmName(farmerProfile.name);
      setFarmBio(farmerProfile.bio);
      setFarmLoc(farmerProfile.location);
      setFarmLandSize(farmerProfile.landSize);
      setFarmSoilType(farmerProfile.soilType);
      setFarmWater(farmerProfile.waterSource);
      setFarmCrops(farmerProfile.cropsGrown);
    }
  }, [farmerProfile]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setToken(data.token);
        localStorage.setItem('admin_token', data.token);
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Unable to connect to backend server');
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('admin_token');
  };

  const handleStartEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdPrice(prod.price);
    setProdUnit(prod.unit);
    setProdCategory(prod.category);
    setProdDesc(prod.description || '');
    setProdStock(prod.stock);
    setProdImage(null);
    setProdFarmerId(prod.farmerId || 1);
    const fileInput = document.getElementById('product-image-input') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setProdName('');
    setProdPrice('');
    setProdUnit('kg');
    setProdCategory('Vegetables');
    setProdDesc('');
    setProdStock('100');
    setProdImage(null);
    setProdFarmerId(1);
    const fileInput = document.getElementById('product-image-input') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodStock) {
      setErrorMsg('Please enter product name, price, and stock levels.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formData = new FormData();
    formData.append('name', prodName);
    formData.append('price', prodPrice);
    formData.append('unit', prodUnit);
    formData.append('category', prodCategory);
    formData.append('description', prodDesc);
    formData.append('stock', prodStock);
    formData.append('farmerId', prodFarmerId.toString());
    if (prodImage) {
      formData.append('image', prodImage);
    }

    const isEditing = !!editingProduct;
    const url = isEditing
      ? `${backendUrl}/api/products/${editingProduct.id}`
      : `${backendUrl}/api/products`;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Authorization': token || '',
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(isEditing ? 'Product updated successfully!' : 'Product added successfully!');
        
        // Reset form
        setProdName('');
        setProdPrice('');
        setProdDesc('');
        setProdStock('100');
        setProdImage(null);
        setProdFarmerId(1);
        setEditingProduct(null);
        
        // Reset file input element manually
        const fileInput = document.getElementById('product-image-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        onRefreshData();
      } else {
        setErrorMsg(data.error || `Failed to ${isEditing ? 'update' : 'add'} product`);
      }
    } catch (err) {
      setErrorMsg('Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch(`${backendUrl}/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token || '',
        },
      });

      if (res.ok) {
        setSuccessMsg('Product deleted successfully');
        onRefreshData();
      } else {
        const data = await res.json();
        setErrorMsg(data.error || 'Failed to delete product');
      }
    } catch (err) {
      setErrorMsg('Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formData = new FormData();
    formData.append('name', farmName);
    formData.append('bio', farmBio);
    formData.append('location', farmLoc);
    formData.append('landSize', farmLandSize);
    formData.append('soilType', farmSoilType);
    formData.append('waterSource', farmWater);
    formData.append('cropsGrown', farmCrops);
    if (farmPhoto) {
      formData.append('farmerPhoto', farmPhoto);
    }
    if (landPhoto) {
      formData.append('landPhoto', landPhoto);
    }
    if (farmVideo) {
      formData.append('coverVideo', farmVideo);
    }

    try {
      const res = await fetch(`${backendUrl}/api/farmer-info`, {
        method: 'PUT',
        headers: {
          'Authorization': token || '',
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Profile updated successfully!');
        setFarmPhoto(null);
        setLandPhoto(null);
        setFarmVideo(null);
        const farmerInput = document.getElementById('farmer-photo-input') as HTMLInputElement;
        if (farmerInput) farmerInput.value = '';
        const landInput = document.getElementById('land-photo-input') as HTMLInputElement;
        if (landInput) landInput.value = '';
        const videoInput = document.getElementById('cover-video-input') as HTMLInputElement;
        if (videoInput) videoInput.value = '';
        onRefreshData();
      } else {
        setErrorMsg(data.error || 'Failed to update profile');
      }
    } catch (err) {
      setErrorMsg('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // --- UNAUTHENTICATED STATE ---
  if (!token) {
    return (
      <div className="container" style={styles.authContainer}>
        <div className="card-premium" style={styles.authCard}>
          <div style={styles.authIconWrapper}>
            <Lock size={32} color="hsl(var(--primary))" />
          </div>
          <h2 style={styles.authTitle}>Farmer Admin Portal</h2>
          <p style={styles.authSubtitle}>Please enter your 4-digit passcode to login and manage products.</p>
          
          <form onSubmit={handleLogin} style={styles.authForm}>
            <input
              type="password"
              className="input-premium"
              style={styles.passcodeInput}
              placeholder="••••"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              maxLength={8}
              required
            />
            {authError && <div style={styles.authError}>{authError}</div>}
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD ---
  return (
    <div className="container fade-in" style={styles.dashboardContainer}>
      {/* Top Banner */}
      <div style={styles.dashboardHeader}>
        <div>
          <h1 style={styles.dashboardTitle}>Admin Dashboard</h1>
          <p style={styles.dashboardSubtitle}>Manage products catalog, check stock levels, and update farmer profiles.</p>
        </div>
        <button className="btn-secondary" style={styles.logoutBtn} onClick={handleLogout}>
          Lock Console
        </button>
      </div>

      {/* Feedback Messages */}
      {successMsg && (
        <div style={styles.successAlert}>
          <Check size={18} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={styles.errorAlert}>
          <ShieldAlert size={18} /> {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabBar}>
        <button
          style={{
            ...styles.tabButton,
            ...(activeSubTab === 'products' ? styles.tabActive : {}),
          }}
          onClick={() => {
            setActiveSubTab('products');
            setErrorMsg('');
            setSuccessMsg('');
          }}
        >
          Manage Catalog
        </button>
        <button
          style={{
            ...styles.tabButton,
            ...(activeSubTab === 'profile' ? styles.tabActive : {}),
          }}
          onClick={() => {
            setActiveSubTab('profile');
            setErrorMsg('');
            setSuccessMsg('');
          }}
        >
          Edit Farmer & Land Profile
        </button>
      </div>

      {/* Tab 1: Products */}
      {activeSubTab === 'products' && (
        <div style={styles.catalogLayout} className="admin-catalog-grid">
          {/* Add Product Form */}
          <div className="card-premium admin-form-card" style={styles.formCard}>
            <h3 style={styles.formHeading}>
              {editingProduct ? <Edit2 size={20} /> : <Plus size={20} />}
              {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Produce'}
            </h3>
            <form onSubmit={handleSaveProduct} style={styles.adminForm}>
              <div style={styles.formRow} className="admin-form-row">
                <div style={styles.formGroup}>
                  <label style={styles.label}>Product Name</label>
                  <input
                    type="text"
                    className="input-premium"
                    placeholder="e.g. Alphonso Mangoes"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category</label>
                  <select
                    className="input-premium"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Herbs">Herbs / Greens</option>
                    <option value="Other">Other Specials</option>
                  </select>
                </div>
              </div>

              <div style={styles.formRow} className="admin-form-row">
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-premium"
                    placeholder="e.g. 150"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Unit</label>
                  <select
                    className="input-premium"
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                  >
                    <option value="kg">per kg</option>
                    <option value="bunch">per bunch</option>
                    <option value="piece">per piece</option>
                    <option value="pack">per pack</option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Stock Quantity Available</label>
                <input
                  type="number"
                  step="0.1"
                  className="input-premium"
                  placeholder="e.g. 100"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Associated Farmer / Grower</label>
                <select
                  className="input-premium"
                  value={prodFarmerId}
                  onChange={(e) => setProdFarmerId(parseInt(e.target.value))}
                >
                  {farmers.length > 0 ? (
                    farmers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.location.split(',')[0] || f.location})
                      </option>
                    ))
                  ) : (
                    <option value={1}>Default Farmer (Aarushi Reddy)</option>
                  )}
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  className="input-premium"
                  rows={3}
                  placeholder="Write a brief, fresh description about this produce..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Produce Image</label>
                <div style={styles.fileInputWrapper}>
                  <Upload size={18} style={styles.uploadIcon} />
                  <input
                    id="product-image-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProdImage(e.target.files?.[0] || null)}
                  />
                </div>
                {prodImage && (
                  <div style={styles.previewContainer}>
                    <span style={styles.previewLabel}>New Selection Preview:</span>
                    <img
                      src={URL.createObjectURL(prodImage)}
                      alt="Selected product preview"
                      style={styles.previewImage}
                    />
                  </div>
                )}
                {editingProduct?.imageUrl && !prodImage && (
                  <div style={styles.previewContainer}>
                    <span style={styles.previewLabel}>Current Published Image:</span>
                    <img
                      src={resolveImageUrl(editingProduct.imageUrl)}
                      alt="Current product preview"
                      style={styles.previewImage}
                    />
                  </div>
                )}
              </div>

              <div style={styles.btnRow}>
                <button type="submit" className="btn-primary" style={styles.submitBtn} disabled={loading}>
                  {loading ? (
                    <RefreshCw size={18} className="loading-spin" />
                  ) : editingProduct ? (
                    'Update Product Details'
                  ) : (
                    'Save and Publish Product'
                  )}
                </button>
                {editingProduct && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={styles.cancelBtn}
                    onClick={handleCancelEdit}
                    disabled={loading}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List of Products */}
          <div className="card-premium" style={styles.listCard}>
            <h3 style={styles.formHeading}>Publish Status & Stock</h3>
            <div style={styles.tableWrapper}>
              {products.length === 0 ? (
                <p style={styles.emptyListText}>No products added yet.</p>
              ) : (
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeaderRow}>
                      <th style={styles.th}>Produce</th>
                      <th style={styles.th}>Category</th>
                      <th style={styles.th}>Price</th>
                      <th style={styles.th}>Stock</th>
                      <th style={styles.th}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((prod) => (
                      <tr key={prod.id} style={styles.tr}>
                        <td style={styles.td}>
                          <div style={styles.productTdCell}>
                            {prod.imageUrl ? (
                              <img
                                src={resolveImageUrl(prod.imageUrl)}
                                alt={prod.name}
                                style={styles.productThumbnail}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=100';
                                }}
                              />
                            ) : (
                              <div style={styles.thumbnailPlaceholder}>
                                <ImageIcon size={16} color="hsl(var(--primary) / 0.4)" />
                              </div>
                            )}
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={styles.productTdName}>{prod.name}</span>
                              <span style={styles.growerTdLabel}>
                                Grower: {farmers.find((f) => f.id === prod.farmerId)?.name || 'Default Grower'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td style={styles.td}>
                          <span className="badge-category">{prod.category}</span>
                        </td>
                        <td style={styles.td}>
                          <strong>₹{parseFloat(prod.price).toFixed(2)}</strong> / {prod.unit}
                        </td>
                        <td style={styles.td}>
                          {parseFloat(prod.stock)} {prod.unit}
                        </td>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              style={styles.actionEditBtn}
                              onClick={() => handleStartEditProduct(prod)}
                              disabled={loading}
                              title="Edit product details"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              style={styles.actionDeleteBtn}
                              onClick={() => handleDeleteProduct(prod.id)}
                              disabled={loading}
                              title="Delete product"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Profile */}
      {activeSubTab === 'profile' && (
        <div className="card-premium admin-profile-edit-card" style={styles.profileEditCard}>
          <h3 style={styles.formHeading}>
            <Edit2 size={20} /> Edit Farming Profile & Ecology
          </h3>
          <form onSubmit={handleUpdateProfile} style={styles.adminForm}>
            <div style={styles.formRow} className="admin-form-row">
              <div style={styles.formGroup}>
                <label style={styles.label}>Farmer's Name</label>
                <input
                  type="text"
                  className="input-premium"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Farm Location</label>
                <input
                  type="text"
                  className="input-premium"
                  value={farmLoc}
                  onChange={(e) => setFarmLoc(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Farmer Biography & Narrative</label>
              <textarea
                className="input-premium"
                rows={5}
                value={farmBio}
                onChange={(e) => setFarmBio(e.target.value)}
                required
              />
            </div>

            <div style={styles.formRow} className="admin-form-row">
              <div style={styles.formGroup}>
                <label style={styles.label}>Total Cultivated Land Size</label>
                <input
                  type="text"
                  className="input-premium"
                  placeholder="e.g. 5 Acres"
                  value={farmLandSize}
                  onChange={(e) => setFarmLandSize(e.target.value)}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Soil Composition Details</label>
                <input
                  type="text"
                  className="input-premium"
                  placeholder="e.g. Alluvial Loamy Silt"
                  value={farmSoilType}
                  onChange={(e) => setFarmSoilType(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={styles.formRow} className="admin-form-row">
              <div style={styles.formGroup}>
                <label style={styles.label}>Water Supply / Irrigation System</label>
                <input
                  type="text"
                  className="input-premium"
                  placeholder="e.g. Spring feeding with automation"
                  value={farmWater}
                  onChange={(e) => setFarmWater(e.target.value)}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Primary crops harvested</label>
                <input
                  type="text"
                  className="input-premium"
                  placeholder="e.g. Greens, Apples, Herbs"
                  value={farmCrops}
                  onChange={(e) => setFarmCrops(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={styles.formRow} className="admin-form-row">
              <div style={styles.formGroup}>
                <label style={styles.label}>Farmer Profile Photo</label>
                <div style={styles.fileInputWrapper}>
                  <Upload size={18} style={styles.uploadIcon} />
                  <input
                    id="farmer-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFarmPhoto(e.target.files?.[0] || null)}
                  />
                </div>
                {farmPhoto && (
                  <div style={styles.previewContainer}>
                    <img src={URL.createObjectURL(farmPhoto)} alt="Farmer selection preview" style={styles.previewImage} />
                  </div>
                )}
                {farmerProfile?.imageUrl && !farmPhoto && (
                  <div style={styles.previewContainer}>
                    <img src={resolveImageUrl(farmerProfile.imageUrl)} alt="Current farmer profile" style={styles.previewImage} />
                  </div>
                )}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Farm Land Photograph</label>
                <div style={styles.fileInputWrapper}>
                  <Upload size={18} style={styles.uploadIcon} />
                  <input
                    id="land-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLandPhoto(e.target.files?.[0] || null)}
                  />
                </div>
                {landPhoto && (
                  <div style={styles.previewContainer}>
                    <img src={URL.createObjectURL(landPhoto)} alt="Land selection preview" style={styles.previewImage} />
                  </div>
                )}
                {farmerProfile?.landImageUrl && !landPhoto && (
                  <div style={styles.previewContainer}>
                    <img src={resolveImageUrl(farmerProfile.landImageUrl)} alt="Current farm land" style={styles.previewImage} />
                  </div>
                )}
              </div>
            </div>

            <div style={styles.formRow} className="admin-form-row">
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Video size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                  Homepage Cover Video (Ambient loop banner)
                </label>
                <div style={styles.fileInputWrapper}>
                  <Upload size={18} style={styles.uploadIcon} />
                  <input
                    id="cover-video-input"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setFarmVideo(e.target.files?.[0] || null)}
                  />
                </div>
                {farmVideo && (
                  <div style={styles.previewContainer}>
                    <video src={URL.createObjectURL(farmVideo)} style={styles.previewVideo} muted controls />
                  </div>
                )}
                {farmerProfile?.coverVideoUrl && !farmVideo && (
                  <div style={styles.previewContainer}>
                    <video src={resolveImageUrl(farmerProfile.coverVideoUrl)} style={styles.previewVideo} muted controls />
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={styles.submitBtn} disabled={loading}>
              {loading ? <RefreshCw size={18} className="loading-spin" /> : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  authContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 0',
  },
  authCard: {
    width: '100%',
    maxWidth: '420px',
    padding: '40px 32px',
    textAlign: 'center',
  },
  authIconWrapper: {
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    backgroundColor: 'hsl(var(--primary-glow))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
  },
  authTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.8rem',
    color: 'hsl(var(--primary))',
    fontWeight: '700',
    marginBottom: '8px',
  },
  authSubtitle: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.9rem',
    marginBottom: '28px',
  },
  authForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  passcodeInput: {
    letterSpacing: '8px',
    textAlign: 'center',
    fontSize: '1.5rem',
  },
  authError: {
    color: 'hsl(340 85% 45%)',
    backgroundColor: 'hsl(340 85% 95%)',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  dashboardContainer: {
    padding: '40px 24px 80px',
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    borderBottom: '1px solid hsl(var(--border))',
    paddingBottom: '24px',
  },
  dashboardTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '2.5rem',
    color: 'hsl(var(--primary))',
    fontWeight: '700',
  },
  dashboardSubtitle: {
    color: 'hsl(var(--text-muted))',
    fontSize: '1rem',
  },
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '0.9rem',
  },
  successAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'hsl(142 45% 95%)',
    color: 'hsl(142 45% 25%)',
    padding: '12px 18px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    marginBottom: '20px',
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'hsl(340 85% 95%)',
    color: 'hsl(340 85% 45%)',
    padding: '12px 18px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    marginBottom: '20px',
  },
  tabBar: {
    display: 'flex',
    gap: '8px',
    borderBottom: '2px solid hsl(var(--border))',
    paddingBottom: '2px',
    marginBottom: '32px',
  },
  tabButton: {
    border: 'none',
    background: 'none',
    padding: '12px 24px',
    fontSize: '1rem',
    fontWeight: '600',
    color: 'hsl(var(--text-muted))',
    cursor: 'pointer',
    position: 'relative',
    transition: 'var(--transition-smooth)',
  },
  tabActive: {
    color: 'hsl(var(--primary))',
    fontWeight: '750',
    borderBottom: '3px solid hsl(var(--primary))',
  },
  catalogLayout: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 1.3fr',
    gap: '32px',
  },
  formCard: {
    padding: '28px',
    height: 'fit-content',
  },
  formHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'var(--font-serif)',
    fontSize: '1.4rem',
    color: 'hsl(var(--primary))',
    fontWeight: '750',
    marginBottom: '24px',
    borderBottom: '1px solid hsl(var(--border))',
    paddingBottom: '12px',
  },
  adminForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formRow: {
    display: 'flex',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: 1,
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'hsl(var(--text-muted))',
  },
  fileInputWrapper: {
    position: 'relative',
    border: '1.5px dashed hsl(var(--border))',
    padding: '16px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    backgroundColor: 'hsl(var(--bg-warm) / 0.2)',
  },
  uploadIcon: {
    color: 'hsl(var(--text-muted))',
    marginBottom: '4px',
  },
  fileName: {
    fontSize: '0.8rem',
    color: 'hsl(var(--primary))',
    fontWeight: '600',
  },
  submitBtn: {
    padding: '14px',
    marginTop: '10px',
  },
  listCard: {
    padding: '28px',
    height: 'fit-content',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  tableHeaderRow: {
    borderBottom: '1px solid hsl(var(--border))',
  },
  th: {
    padding: '12px 16px',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'hsl(var(--text-muted))',
    textTransform: 'uppercase',
  },
  tr: {
    borderBottom: '1px solid hsl(var(--border))',
    transition: 'var(--transition-smooth)',
  },
  td: {
    padding: '14px 16px',
    fontSize: '0.92rem',
  },
  productTdCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  productTdName: {
    fontWeight: '600',
    color: 'hsl(var(--text-main))',
  },
  growerTdLabel: {
    fontSize: '0.78rem',
    color: 'hsl(var(--text-muted))',
    marginTop: '2px',
  },
  actionDeleteBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(340 85% 60%)',
    padding: '6px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)',
  },
  actionEditBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'hsl(var(--accent))',
    padding: '6px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)',
  },
  btnRow: {
    display: 'flex',
    gap: '12px',
    marginTop: '10px',
  },
  cancelBtn: {
    padding: '14px 24px',
  },
  emptyListText: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.95rem',
    textAlign: 'center',
    padding: '40px 0',
  },
  profileEditCard: {
    padding: '36px',
    maxWidth: '800px',
    margin: '0 auto',
  },
  productThumbnail: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    objectFit: 'cover',
    border: '1px solid hsl(var(--border))',
    backgroundColor: 'hsl(var(--bg-warm))',
  },
  thumbnailPlaceholder: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    backgroundColor: 'hsl(var(--primary-glow))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid hsl(var(--border) / 0.5)',
  },
  previewContainer: {
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  previewLabel: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'hsl(var(--text-muted))',
  },
  previewImage: {
    width: '120px',
    height: '120px',
    borderRadius: '8px',
    objectFit: 'cover',
    border: '1px solid hsl(var(--border))',
  },
  previewVideo: {
    width: '240px',
    height: '135px',
    borderRadius: '8px',
    objectFit: 'cover',
    border: '1px solid hsl(var(--border))',
  },
};

const customKeyframeStyle = `
  @keyframes spin {
    100% { transform: rotate(360deg); }
  }
  .loading-spin {
    animation: spin 1s linear infinite;
  }
  @media (max-width: 992px) {
    .admin-catalog-grid {
      grid-template-columns: 1fr !important;
      gap: 24px !important;
    }
  }
  @media (max-width: 768px) {
    /* Stack catalog dashboard layouts */
    .admin-catalog-grid {
      grid-template-columns: 1fr !important;
      gap: 24px !important;
    }
    /* Stacking form rows vertically */
    .admin-form-row {
      flex-direction: column !important;
      gap: 12px !important;
    }
    /* Reduce padding inside dashboard panels on mobile */
    .admin-profile-edit-card {
      padding: 20px 16px !important;
    }
    .admin-form-card {
      padding: 20px 16px !important;
    }
  }
`;
if (typeof document !== 'undefined') {
  const sheet = document.createElement('style');
  sheet.innerText = customKeyframeStyle;
  document.head.appendChild(sheet);
}
