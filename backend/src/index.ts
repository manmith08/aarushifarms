import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getDb, initDatabase } from './db';
import { products, farmerInfo } from './schema';
import { eq } from 'drizzle-orm';

type Bindings = {
  DATABASE_URL: string;
  ADMIN_PASSCODE: string;
  BUCKET: R2Bucket;
  R2_PUBLIC_URL?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Helper to resolve absolute R2 URL
const getR2Url = (key: string, c: any) => {
  const env = c.env;
  if (env.R2_PUBLIC_URL) {
    const base = env.R2_PUBLIC_URL.endsWith('/') ? env.R2_PUBLIC_URL.slice(0, -1) : env.R2_PUBLIC_URL;
    return `${base}/${key}`;
  }
  const origin = new URL(c.req.url).origin;
  return `${origin}/api/images/${key}`;
};

// Helper to extract key from R2 URL
const getR2KeyFromUrl = (url: string | null, env: any) => {
  if (!url) return '';
  if (url.includes('/api/images/')) {
    return url.split('/api/images/')[1];
  }
  if (env.R2_PUBLIC_URL && url.startsWith(env.R2_PUBLIC_URL)) {
    const base = env.R2_PUBLIC_URL.endsWith('/') ? env.R2_PUBLIC_URL : `${env.R2_PUBLIC_URL}/`;
    return url.replace(base, '');
  }
  return '';
};

// Enable CORS for frontend local development and production Pages domain
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// Automatic database initialization middleware
app.use('/api/*', async (c, next) => {
  if (c.req.method === 'OPTIONS') {
    return await next();
  }
  
  const dbUrl = c.env.DATABASE_URL;
  if (!dbUrl) {
    return c.json({
      error: 'DATABASE_URL environment variable is missing.',
      setupRequired: true,
      message: 'Please set the DATABASE_URL in wrangler.jsonc or .dev.vars to connect to Neon DB.'
    }, 500);
  }

  try {
    await initDatabase(dbUrl);
  } catch (err: any) {
    console.error('Database initialization error:', err);
    return c.json({
      error: 'Failed to connect/initialize Neon Database.',
      details: err.message
    }, 500);
  }
  
  await next();
});

// Admin Passcode helper
const getAdminPasscode = (env: Bindings) => {
  return env.ADMIN_PASSCODE || '8374';
};

// Check admin authentication
const isAuthorized = (c: any) => {
  const authHeader = c.req.header('Authorization');
  const passcode = getAdminPasscode(c.env);
  return authHeader === passcode;
};

// --- AUTH ENDPOINTS ---
app.post('/api/auth/login', async (c) => {
  try {
    const { passcode } = await c.req.json();
    const serverPasscode = getAdminPasscode(c.env);
    
    if (passcode === serverPasscode) {
      return c.json({ success: true, token: serverPasscode });
    }
    return c.json({ success: false, error: 'Invalid Passcode' }, 401);
  } catch (err) {
    return c.json({ success: false, error: 'Invalid Request Data' }, 400);
  }
});

app.get('/api/auth/verify', (c) => {
  if (isAuthorized(c)) {
    return c.json({ valid: true });
  }
  return c.json({ valid: false }, 401);
});

// --- PRODUCT ENDPOINTS ---

// 1. Get all products
app.get('/api/products', async (c) => {
  try {
    const { db } = getDb(c.env.DATABASE_URL);
    const allProducts = await db.select().from(products);
    return c.json(allProducts);
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch products', details: err.message }, 500);
  }
});

// 1.5. Get all farmers
app.get('/api/farmers', async (c) => {
  try {
    const { db } = getDb(c.env.DATABASE_URL);
    const allFarmers = await db.select().from(farmerInfo);
    return c.json(allFarmers);
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch farmers', details: err.message }, 500);
  }
});

// 2. Add product (Admin only, handles optional image upload)
app.post('/api/products', async (c) => {
  if (!isAuthorized(c)) {
    return c.json({ error: 'Unauthorized access' }, 401);
  }

  try {
    const body = await c.req.parseBody();
    const name = body['name'] as string;
    const description = body['description'] as string;
    const priceStr = body['price'] as string;
    const unit = body['unit'] as string;
    const category = body['category'] as string;
    const stockStr = body['stock'] as string;
    const farmerIdStr = body['farmerId'] as string;
    const imageFile = body['image'];

    if (!name || !priceStr || !unit || !category) {
      return c.json({ error: 'Missing required product information (name, price, unit, category)' }, 400);
    }

    let imageUrl = '';
    
    // Upload image to R2 if provided and BUCKET is bound
    if (imageFile && imageFile instanceof File && imageFile.size > 0) {
      if (c.env.BUCKET) {
        const fileExt = imageFile.name.split('.').pop() || 'jpg';
        const key = `products/${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        
        await c.env.BUCKET.put(key, imageFile.stream(), {
          httpMetadata: { contentType: imageFile.type || 'image/jpeg' }
        });
        imageUrl = getR2Url(key, c);
      } else {
        console.warn('R2 BUCKET binding is missing. Image was not stored.');
      }
    }

    const farmerId = farmerIdStr ? parseInt(farmerIdStr) : 1;

    const newProduct = {
      id: crypto.randomUUID(),
      name,
      description: description || '',
      price: priceStr,
      unit,
      category,
      imageUrl: imageUrl || null,
      stock: stockStr || '0.00',
      farmerId: farmerId || 1
    };

    const { db } = getDb(c.env.DATABASE_URL);
    await db.insert(products).values(newProduct);

    return c.json({ success: true, product: newProduct });
  } catch (err: any) {
    console.error('Error adding product:', err);
    return c.json({ error: 'Failed to add product', details: err.message }, 500);
  }
});

// 2.5. Update product (Admin only)
app.put('/api/products/:id', async (c) => {
  if (!isAuthorized(c)) {
    return c.json({ error: 'Unauthorized access' }, 401);
  }

  try {
    const id = c.req.param('id');
    const body = await c.req.parseBody();
    const name = body['name'] as string;
    const description = body['description'] as string;
    const priceStr = body['price'] as string;
    const unit = body['unit'] as string;
    const category = body['category'] as string;
    const stockStr = body['stock'] as string;
    const farmerIdStr = body['farmerId'] as string;
    const imageFile = body['image'];

    if (!name || !priceStr || !unit || !category) {
      return c.json({ error: 'Missing required product information (name, price, unit, category)' }, 400);
    }

    const { db } = getDb(c.env.DATABASE_URL);
    
    // Find existing product first
    const productList = await db.select().from(products).where(eq(products.id, id));
    if (productList.length === 0) {
      return c.json({ error: 'Product not found' }, 404);
    }
    
    const existingProduct = productList[0];
    let imageUrl = existingProduct.imageUrl;

    // Upload new image to R2 if provided
    if (imageFile && imageFile instanceof File && imageFile.size > 0) {
      if (c.env.BUCKET) {
        // Clean old image from R2 if it exists
        const oldKey = getR2KeyFromUrl(imageUrl, c.env);
        if (oldKey) {
          try {
            await c.env.BUCKET.delete(oldKey);
          } catch (_) {}
        }
        
        const fileExt = imageFile.name.split('.').pop() || 'jpg';
        const key = `products/${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        
        await c.env.BUCKET.put(key, imageFile.stream(), {
          httpMetadata: { contentType: imageFile.type || 'image/jpeg' }
        });
        imageUrl = getR2Url(key, c);
      }
    }

    const farmerId = farmerIdStr ? parseInt(farmerIdStr) : 1;

    const updatedProduct = {
      name,
      description: description || '',
      price: priceStr,
      unit,
      category,
      imageUrl,
      stock: stockStr || '0.00',
      farmerId: farmerId || 1
    };

    await db.update(products).set(updatedProduct).where(eq(products.id, id));

    return c.json({ success: true, product: { id, ...updatedProduct } });
  } catch (err: any) {
    console.error('Error updating product:', err);
    return c.json({ error: 'Failed to update product', details: err.message }, 500);
  }
});

// 3. Delete product (Admin only)
app.delete('/api/products/:id', async (c) => {
  if (!isAuthorized(c)) {
    return c.json({ error: 'Unauthorized access' }, 401);
  }

  try {
    const id = c.req.param('id');
    const { db } = getDb(c.env.DATABASE_URL);
    
    // Find the product first to potentially delete from R2
    const productList = await db.select().from(products).where(eq(products.id, id));
    if (productList.length === 0) {
      return c.json({ error: 'Product not found' }, 404);
    }

    const product = productList[0];
    
    // If it has an R2 image, clean it up
    if (product.imageUrl && c.env.BUCKET) {
      const key = getR2KeyFromUrl(product.imageUrl, c.env);
      if (key) {
        try {
          await c.env.BUCKET.delete(key);
        } catch (r2Err) {
          console.error('Failed to delete image from R2:', r2Err);
        }
      }
    }

    await db.delete(products).where(eq(products.id, id));
    return c.json({ success: true, message: 'Product deleted' });
  } catch (err: any) {
    return c.json({ error: 'Failed to delete product', details: err.message }, 500);
  }
});

// --- FARMER INFO ENDPOINTS ---

// 1. Get farmer profile and land info
app.get('/api/farmer-info', async (c) => {
  try {
    const { db } = getDb(c.env.DATABASE_URL);
    const profile = await db.select().from(farmerInfo).where(eq(farmerInfo.id, 1));
    if (profile.length === 0) {
      return c.json({ error: 'Farmer profile not found' }, 404);
    }
    return c.json(profile[0]);
  } catch (err: any) {
    return c.json({ error: 'Failed to fetch farmer profile', details: err.message }, 500);
  }
});

// 2. Update farmer info (Admin only)
app.put('/api/farmer-info', async (c) => {
  if (!isAuthorized(c)) {
    return c.json({ error: 'Unauthorized access' }, 401);
  }

  try {
    const body = await c.req.parseBody();
    const name = body['name'] as string;
    const bio = body['bio'] as string;
    const location = body['location'] as string;
    const landSize = body['landSize'] as string;
    const soilType = body['soilType'] as string;
    const waterSource = body['waterSource'] as string;
    const cropsGrown = body['cropsGrown'] as string;
    const farmerPhotoFile = body['farmerPhoto'];
    const landPhotoFile = body['landPhoto'];
    const coverVideoFile = body['coverVideo'];

    if (!name || !bio || !location || !landSize || !soilType || !waterSource || !cropsGrown) {
      return c.json({ error: 'Missing required profile fields' }, 400);
    }

    const { db } = getDb(c.env.DATABASE_URL);
    
    // Fetch current profile to retain photos/videos if not replaced
    const currentProfileList = await db.select().from(farmerInfo).where(eq(farmerInfo.id, 1));
    const currentProfile = currentProfileList[0] || {};

    let imageUrl = currentProfile.imageUrl || null;
    let landImageUrl = currentProfile.landImageUrl || null;
    let coverVideoUrl = currentProfile.coverVideoUrl || null;

    // Upload farmer photo if provided
    if (farmerPhotoFile && farmerPhotoFile instanceof File && farmerPhotoFile.size > 0) {
      if (c.env.BUCKET) {
        // Clean old image from R2
        const oldKey = getR2KeyFromUrl(imageUrl, c.env);
        if (oldKey) {
          try {
            await c.env.BUCKET.delete(oldKey);
          } catch (_) {}
        }
        
        const fileExt = farmerPhotoFile.name.split('.').pop() || 'jpg';
        const key = `profile/farmer-${Date.now()}.${fileExt}`;
        await c.env.BUCKET.put(key, farmerPhotoFile.stream(), {
          httpMetadata: { contentType: farmerPhotoFile.type || 'image/jpeg' }
        });
        imageUrl = getR2Url(key, c);
      }
    }

    // Upload land photo if provided
    if (landPhotoFile && landPhotoFile instanceof File && landPhotoFile.size > 0) {
      if (c.env.BUCKET) {
        // Clean old image from R2
        const oldKey = getR2KeyFromUrl(landImageUrl, c.env);
        if (oldKey) {
          try {
            await c.env.BUCKET.delete(oldKey);
          } catch (_) {}
        }

        const fileExt = landPhotoFile.name.split('.').pop() || 'jpg';
        const key = `profile/land-${Date.now()}.${fileExt}`;
        await c.env.BUCKET.put(key, landPhotoFile.stream(), {
          httpMetadata: { contentType: landPhotoFile.type || 'image/jpeg' }
        });
        landImageUrl = getR2Url(key, c);
      }
    }

    // Upload cover video if provided
    if (coverVideoFile && coverVideoFile instanceof File && coverVideoFile.size > 0) {
      if (c.env.BUCKET) {
        // Clean old video from R2
        const oldKey = getR2KeyFromUrl(coverVideoUrl, c.env);
        if (oldKey) {
          try {
            await c.env.BUCKET.delete(oldKey);
          } catch (_) {}
        }

        const fileExt = coverVideoFile.name.split('.').pop() || 'mp4';
        const key = `profile/cover-${Date.now()}.${fileExt}`;
        await c.env.BUCKET.put(key, coverVideoFile.stream(), {
          httpMetadata: { contentType: coverVideoFile.type || 'video/mp4' }
        });
        coverVideoUrl = getR2Url(key, c);
      }
    }

    const updatedProfile = {
      name,
      bio,
      location,
      landSize,
      soilType,
      waterSource,
      cropsGrown,
      imageUrl,
      landImageUrl,
      coverVideoUrl
    };

    await db.update(farmerInfo).set(updatedProfile).where(eq(farmerInfo.id, 1));
    return c.json({ success: true, profile: updatedProfile });
  } catch (err: any) {
    console.error('Error updating farmer profile:', err);
    return c.json({ error: 'Failed to update profile', details: err.message }, 500);
  }
});

// --- IMAGE SERVICE ENDPOINT ---
// Retrieve images stored in Cloudflare R2 bucket and stream them to the client
app.get('/api/images/:folder/:key', async (c) => {
  const folder = c.req.param('folder');
  const keyName = c.req.param('key');
  const fullKey = `${folder}/${keyName}`;

  if (!c.env.BUCKET) {
    return c.text('R2 bucket binding is not configured', 500);
  }

  try {
    const object = await c.env.BUCKET.get(fullKey);
    if (!object) {
      return c.text('Image not found', 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    
    const contentType = headers.get('content-type') || 'image/jpeg';
    headers.set('content-type', contentType);

    // Stream the R2 object body directly
    return new Response(object.body, { headers });
  } catch (err: any) {
    return c.text(`Failed to load image: ${err.message}`, 500);
  }
});

export default app;
