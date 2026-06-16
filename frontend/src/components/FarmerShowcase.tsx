import React from 'react';
import { MapPin, Sparkles, Layers, Droplet, Sprout, Landmark } from 'lucide-react';

export interface FarmerProfile {
  id?: number;
  name: string;
  bio: string;
  location: string;
  landSize: string;
  soilType: string;
  waterSource: string;
  cropsGrown: string;
  imageUrl: string | null;
  landImageUrl: string | null;
  coverVideoUrl: string | null;
}

interface FarmerShowcaseProps {
  profile: FarmerProfile;
  backendUrl: string;
}

export const FarmerShowcase: React.FC<FarmerShowcaseProps> = ({ profile, backendUrl }) => {
  const resolveUrl = (path: string | null, fallback: string) => {
    if (!path) return fallback;
    if (path.startsWith('http')) return path;
    return `${backendUrl}${path}`;
  };

  const farmerPhoto = resolveUrl(
    profile.imageUrl,
    'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=600'
  );
  const landPhoto = resolveUrl(
    profile.landImageUrl,
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1000'
  );

  return (
    <div className="fade-in" style={styles.container}>
      {/* Editorial Farm Hero */}
      <div style={styles.heroSection} className="farmer-hero-section">
        <div style={styles.heroOverlay} />
        <img src={landPhoto} alt="Organic Farmland" style={styles.heroImage} className="farmer-hero-image" />
        <div style={styles.heroContent} className="farmer-hero-content">
          <span style={styles.heroTag}>
            <Sparkles size={12} color="#1e252b" /> CULTIVATOR CHRONICLE
          </span>
          <h1 style={styles.heroTitle} className="farmer-hero-title">{profile.name}</h1>
          <p style={styles.heroSubtitle}>
            <MapPin size={16} color="hsl(var(--accent))" /> {profile.location}
          </p>
        </div>
      </div>

      <div className="container farmer-showcase-grid" style={styles.mainGrid}>
        {/* Magazine Story Section */}
        <div style={styles.storyCard} className="card-premium farmer-story-card">
          <div style={styles.storyHeader}>
            <img src={farmerPhoto} alt={profile.name} style={styles.farmerAvatar} className="farmer-avatar-img" />
            <div>
              <span style={styles.authorBadge}>THE GROWER</span>
              <h2 style={styles.storyTitle} className="farmer-story-title">{profile.name}</h2>
              <p style={styles.storySubtitleName}>Third-generation organic farming leader</p>
            </div>
          </div>
          <h3 style={styles.editorialIntro} className="farmer-editorial-intro">“We don’t grow fruits to maximize profits. We grow them to provide the highest quality, freshest, and healthiest fruits for our customers.”</h3>
          <p style={styles.bioText} className="farmer-bio-text">{profile.bio}</p>
        </div>

        {/* Technical Ecology Specifications */}
        <div style={styles.landCard} className="card-premium farmer-land-card">
          <h2 style={styles.specsTitle}>TERROIR & SPECS</h2>
          <p style={styles.specsSubtitle}>Ecological matrices of our high-altitude cultivation</p>
          
          <div style={styles.specsGrid} className="farmer-specs-grid">
            <div style={styles.specBox} className="farmer-spec-box">
              <div style={{ ...styles.specIcon, backgroundColor: 'hsl(38 86% 45% / 0.08)', color: 'hsl(38 86% 45%)' }}>
                <Landmark size={18} />
              </div>
              <div>
                <span style={styles.specLabel}>Total Estate</span>
                <span style={styles.specValue}>{profile.landSize}</span>
              </div>
            </div>

            <div style={styles.specBox}>
              <div style={{ ...styles.specIcon, backgroundColor: 'hsl(140 45% 10% / 0.08)', color: 'hsl(140 45% 12%)' }}>
                <Layers size={18} />
              </div>
              <div>
                <span style={styles.specLabel}>Soil Terroir</span>
                <span style={styles.specValue}>{profile.soilType}</span>
              </div>
            </div>

            <div style={styles.specBox}>
              <div style={{ ...styles.specIcon, backgroundColor: 'hsl(199 89% 48% / 0.08)', color: 'hsl(199 89% 45%)' }}>
                <Droplet size={18} />
              </div>
              <div>
                <span style={styles.specLabel}>Irrigation Architecture</span>
                <span style={styles.specValue}>{profile.waterSource}</span>
              </div>
            </div>

            <div style={styles.specBox}>
              <div style={{ ...styles.specIcon, backgroundColor: 'hsl(280 65% 50% / 0.08)', color: 'hsl(280 65% 45%)' }}>
                <Sprout size={18} />
              </div>
              <div>
                <span style={styles.specLabel}>Predominant Harvests</span>
                <span style={styles.specValue}>{profile.cropsGrown}</span>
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
    paddingBottom: '80px',
  },
  heroSection: {
    position: 'relative',
    height: '380px',
    width: '100%',
    overflow: 'hidden',
    marginBottom: '50px',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to top, rgba(10, 29, 17, 0.95) 15%, rgba(10, 29, 17, 0.4) 65%, rgba(0,0,0,0) 100%)',
    zIndex: 1,
  },
  heroContent: {
    position: 'absolute',
    bottom: '50px',
    left: '0',
    right: '0',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 32px',
    color: '#fcfbf7',
    zIndex: 2,
  },
  heroTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'hsl(var(--accent))',
    color: '#1e252b',
    padding: '6px 14px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: '800',
    letterSpacing: '0.08em',
    marginBottom: '14px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
  },
  heroTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '3.4rem',
    lineHeight: '1.1',
    fontWeight: '700',
    marginBottom: '10px',
    textShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  heroSubtitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '1.05rem',
    opacity: 0.9,
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1.25fr 1fr',
    gap: '40px',
  },
  storyCard: {
    padding: '40px',
    border: '1px solid hsl(var(--border) / 0.75)',
    borderRadius: '12px',
  },
  storyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    marginBottom: '28px',
    borderBottom: '1px solid hsl(var(--border) / 0.5)',
    paddingBottom: '24px',
  },
  farmerAvatar: {
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid hsl(var(--border))',
    boxShadow: 'var(--shadow-sm)',
  },
  authorBadge: {
    fontSize: '0.7rem',
    fontWeight: '700',
    letterSpacing: '0.1em',
    color: 'hsl(var(--accent))',
    display: 'block',
    marginBottom: '2px',
  },
  storyTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.9rem',
    color: 'hsl(var(--primary))',
    fontWeight: '700',
  },
  storySubtitleName: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.88rem',
  },
  editorialIntro: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.3rem',
    lineHeight: '1.45',
    color: 'hsl(var(--primary-light))',
    fontStyle: 'italic',
    fontWeight: '500',
    marginBottom: '24px',
    borderLeft: '3px solid hsl(var(--accent))',
    paddingLeft: '20px',
  },
  bioText: {
    fontSize: '1.02rem',
    color: 'hsl(var(--text-main))',
    lineHeight: '1.75',
    whiteSpace: 'pre-wrap',
  },
  landCard: {
    padding: '40px',
    backgroundColor: 'hsl(var(--primary-glow) / 0.2)',
    border: '1px solid hsl(var(--border) / 0.6)',
    borderRadius: '12px',
  },
  specsTitle: {
    fontFamily: 'var(--font-sans)',
    fontSize: '1.1rem',
    fontWeight: '800',
    letterSpacing: '0.12em',
    color: 'hsl(var(--primary))',
    marginBottom: '6px',
  },
  specsSubtitle: {
    color: 'hsl(var(--text-muted))',
    fontSize: '0.85rem',
    marginBottom: '32px',
  },
  specsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  specBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    backgroundColor: 'hsl(var(--bg-white))',
    padding: '18px 20px',
    borderRadius: '8px',
    border: '1px solid hsl(var(--border) / 0.6)',
    boxShadow: 'var(--shadow-sm)',
  },
  specIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  specLabel: {
    fontSize: '0.75rem',
    color: 'hsl(var(--text-muted))',
    textTransform: 'uppercase',
    fontWeight: '700',
    display: 'block',
    letterSpacing: '0.08em',
  },
  specValue: {
    fontSize: '0.98rem',
    color: 'hsl(var(--text-main))',
    fontWeight: '600',
  },
};

if (typeof document !== 'undefined') {
  const showcaseStyles = `
    @media (max-width: 992px) {
      /* Tablet View overrides */
      .farmer-showcase-grid {
        grid-template-columns: 1fr !important;
        gap: 24px !important;
      }
      .farmer-hero-title {
        font-size: 2.6rem !important;
      }
      .farmer-hero-section {
        height: 320px !important;
        margin-bottom: 32px !important;
      }
    }
    @media (max-width: 768px) {
      /* Mobile View overrides */
      .farmer-hero-section {
        height: 240px !important;
        margin-bottom: 24px !important;
      }
      .farmer-hero-title {
        font-size: 1.8rem !important;
      }
      .farmer-hero-content {
        bottom: 20px !important;
        padding: 0 16px !important;
      }
      .farmer-story-card, .farmer-land-card {
        padding: 20px 16px !important;
      }
      .farmer-avatar-img {
        width: 70px !important;
        height: 70px !important;
      }
      .farmer-story-title {
        font-size: 1.35rem !important;
      }
      .farmer-editorial-intro {
        font-size: 1.05rem !important;
        padding-left: 14px !important;
        margin-bottom: 16px !important;
      }
      .farmer-bio-text {
        font-size: 0.92rem !important;
        line-height: 1.65 !important;
      }
      .farmer-spec-box {
        padding: 12px 14px !important;
        gap: 12px !important;
      }
    }
  `;
  const sheet = document.createElement('style');
  sheet.innerText = showcaseStyles;
  document.head.appendChild(sheet);
}
