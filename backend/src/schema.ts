import { pgTable, text, numeric, timestamp, integer } from 'drizzle-orm/pg-core';

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  unit: text('unit').notNull(), // 'kg', 'bunch', 'piece', etc.
  category: text('category').notNull(), // 'Fruits', 'Vegetables', etc.
  imageUrl: text('image_url'), // R2 key or public URL
  stock: numeric('stock', { precision: 10, scale: 2 }).default('0.00'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  farmerId: integer('farmer_id').default(1).references(() => farmerInfo.id),
});

export const farmerInfo = pgTable('farmer_info', {
  id: integer('id').primaryKey(), // Single row with id = 1
  name: text('name').notNull(),
  bio: text('bio').notNull(),
  location: text('location').notNull(),
  landSize: text('land_size').notNull(), // e.g., '10 Acres'
  soilType: text('soil_type').notNull(), // e.g., 'Red Sandy Soil'
  waterSource: text('water_source').notNull(), // e.g., 'Borewell Drip'
  cropsGrown: text('crops_grown').notNull(), // e.g., 'Mangoes, Bananas, Spinach'
  imageUrl: text('image_url'), // Photo of the farmer
  landImageUrl: text('land_image_url'), // Photo of the farm land
  coverVideoUrl: text('cover_video_url'), // Looping background video for homepage
});
