import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

let dbInitialized = false;

export function getDb(databaseUrl: string) {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Please configure Neon DB.');
  }
  const sql = neon(databaseUrl);
  const db = drizzle(sql);
  return { db, sql };
}

export async function initDatabase(databaseUrl: string) {
  if (dbInitialized) return;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Cannot initialize database.');
  }
  
  const sql = neon(databaseUrl);
  
  // Create tables if they do not exist
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price DECIMAL(10, 2) NOT NULL,
      unit TEXT NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT,
      stock DECIMAL(10, 2) DEFAULT 0.00,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
  `;
  
  await sql`
    CREATE TABLE IF NOT EXISTS farmer_info (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      bio TEXT NOT NULL,
      location TEXT NOT NULL,
      land_size TEXT NOT NULL,
      soil_type TEXT NOT NULL,
      water_source TEXT NOT NULL,
      crops_grown TEXT NOT NULL,
      image_url TEXT,
      land_image_url TEXT
    );
  `;

  // Dynamically add cover_video_url column if it doesn't exist to handle upgrades
  await sql`
    ALTER TABLE farmer_info ADD COLUMN IF NOT EXISTS cover_video_url TEXT;
  `;

  // Dynamically add farmer_id column if it doesn't exist
  await sql`
    ALTER TABLE products ADD COLUMN IF NOT EXISTS farmer_id INTEGER DEFAULT 1;
  `;

  // Seed default farmer profiles using ON CONFLICT to avoid duplicate keys
  await sql`
    INSERT INTO farmer_info (id, name, bio, location, land_size, soil_type, water_source, crops_grown, image_url, land_image_url)
    VALUES (
      1, 
      'Aarushi Reddy', 
      'Aarushi Reddy is a third-generation farmer passionate about cultivating the finest organic mangoes. Located in the fertile plains of Karimnagar, she employs sustainable, chemical-free methods to yield rich, sweet, and nutrient-dense fruits.', 
      'Gopalraopet, Karimnagar, Telangana, India', 
      '20 Acres', 
      'Red Sandy Loam', 
      'Automated solar-powered Drip Irrigation system using natural local aquifers', 
      'Premium Mangoes, Guavas, organic Vegetables',
      '', 
      ''
    )
    ON CONFLICT (id) DO NOTHING;
  `;

  // Dynamically update farmer 1 name and bio to handle upgrades from Rana Sangram to Aarushi
  await sql`
    UPDATE farmer_info 
    SET name = 'Aarushi Reddy', 
        bio = 'Aarushi Reddy is a third-generation farmer passionate about cultivating the finest organic mangoes. Located in the fertile plains of Karimnagar, he employs sustainable, chemical-free methods to yield rich, sweet, and nutrient-dense fruits.'
    WHERE id = 1 AND name = 'Rana Sangram Reddy';
  `;

  await sql`
    INSERT INTO farmer_info (id, name, bio, location, land_size, soil_type, water_source, crops_grown, image_url, land_image_url)
    VALUES (
      2, 
      'Lakshman Rao', 
      'Lakshman Rao is an organic cultivation pioneer specializing in aromatic herbs and rare leafy greens. His estate in Gopalraopet utilizes traditional composting and biodynamic rain harvesting.', 
      'Gopalraopet, Karimnagar, Telangana, India', 
      '8 Acres', 
      'Alluvial Clay Loam', 
      'Rainwater Harvesting & Natural Wells', 
      'Spinach, Lemongrass, Mint, Coriander, Basil',
      '', 
      ''
    )
    ON CONFLICT (id) DO NOTHING;
  `;

  await sql`
    INSERT INTO farmer_info (id, name, bio, location, land_size, soil_type, water_source, crops_grown, image_url, land_image_url)
    VALUES (
      3, 
      'Rajender Prasad', 
      'Rajender Prasad has spent 25 years cultivating pesticide-free tropical fruits. His orchards are renowned for sweet papayas, local guavas, and native sour lemons.', 
      'Gopalraopet, Karimnagar, Telangana, India', 
      '12 Acres', 
      'Black Cotton Clay Soil', 
      'Borewell Drip Irrigation', 
      'Papayas, Guavas, Lemons, Custard Apples',
      '', 
      ''
    )
    ON CONFLICT (id) DO NOTHING;
  `;
  
  // Seed default products if empty
  const prodCount = await sql`SELECT COUNT(*)::int as count FROM products;`;
  if (prodCount[0] && prodCount[0].count === 0) {
    await sql`
      INSERT INTO products (id, name, description, price, unit, category, image_url, stock, farmer_id)
      VALUES 
        ('1', 'Fresh Himachal Apples', 'Crisp, sweet, and handpicked organic apples directly from our high-altitude orchards.', 180.00, 'kg', 'Fruits', '', 150.00, 1),
        ('2', 'Organic Spinach', 'Tender, nutrient-rich spinach leaves washed in mountain spring water. 100% pesticide-free.', 40.00, 'bunch', 'Vegetables', '', 50.00, 2),
        ('3', 'Mountain Plums', 'Juicy, deep red plums, rich in antioxidants and harvested at peak ripeness.', 120.00, 'kg', 'Fruits', '', 80.00, 1),
        ('4', 'Fresh Broccoli', 'Compact, crisp green broccoli heads grown using sustainable, biodynamic practices.', 90.00, 'piece', 'Vegetables', '', 40.00, 2);
    `;
  }

  dbInitialized = true;
}
