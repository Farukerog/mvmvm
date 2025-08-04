import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  location: varchar("location").notNull(),
  city: varchar("city"),
  district: varchar("district"),
  neighborhood: varchar("neighborhood"),
  brutArea: integer("brut_area"),
  netArea: integer("net_area"),
  propertyType: varchar("property_type").notNull(),
  listingType: varchar("listing_type").notNull().default("satılık"), // satılık/kiralık
  roomConfiguration: varchar("room_configuration"), // 1+1, 2+1, vs.
  status: varchar("status").notNull().default("active"),
  isFeatured: boolean("is_featured").default(false), // Öne çıkan ilanlar
  imageUrl: varchar("image_url"),
  images: text("images").array(), // Çoklu fotoğraf desteği
  consultantId: varchar("consultant_id"), // Danışman referansı
  rooms: integer("rooms"),
  bathrooms: integer("bathrooms"),
  referenceNo: varchar("reference_no"),
  latitude: varchar("latitude").notNull(), // Enlem - zorunlu
  longitude: varchar("longitude").notNull(), // Boylam - zorunlu
  // Yeni özellikler
  buildingAge: varchar("building_age"), // Bina yaşı
  floor: varchar("floor"), // Bulunduğu kat
  totalFloors: varchar("total_floors"), // Kat sayısı
  heating: varchar("heating"), // Isıtma
  kitchen: varchar("kitchen"), // Mutfak
  balcony: varchar("balcony"), // Balkon
  elevator: varchar("elevator"), // Asansör
  parking: varchar("parking"), // Otopark
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const consultants = pgTable("consultants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  title: varchar("title").notNull(),
  email: varchar("email").unique(),
  phone: varchar("phone"),
  bio: text("bio"),
  imageUrl: varchar("image_url"),
  position: integer("position").notNull().default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const heroImages = pgTable("hero_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: varchar("image_url").notNull(),
  title: varchar("title"),
  order: integer("order").notNull().default(1),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const heroVideos = pgTable("hero_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoUrl: varchar("video_url").notNull(),
  title: varchar("title"),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConsultantSchema = createInsertSchema(consultants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHeroImageSchema = createInsertSchema(heroImages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHeroVideoSchema = createInsertSchema(heroVideos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Mahalle fiyat tablosu
export const neighborhoodPrices = pgTable("neighborhood_prices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  district: varchar("district").notNull(), // İlçe (Meram, Selçuklu, Karatay)
  neighborhood: varchar("neighborhood").notNull(), // Mahalle
  buildingAge: varchar("building_age").notNull(), // 0-5, 5-10, 10-15, 15+ yıl
  pricePerSqm: integer("price_per_sqm").notNull(), // m² fiyatı
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type NeighborhoodPrice = typeof neighborhoodPrices.$inferSelect;
export type InsertNeighborhoodPrice = typeof neighborhoodPrices.$inferInsert;

// Contact form submissions table
export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  subject: varchar("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  ipAddress: varchar("ip_address"), // IP adresi takibi için
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  isRead: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Consultant = typeof consultants.$inferSelect;
export type InsertConsultant = z.infer<typeof insertConsultantSchema>;
export type HeroImage = typeof heroImages.$inferSelect;
export type InsertHeroImage = z.infer<typeof insertHeroImageSchema>;
export type HeroVideo = typeof heroVideos.$inferSelect;
export type InsertHeroVideo = z.infer<typeof insertHeroVideoSchema>;

// Media gallery table
export const mediaGallery = pgTable("media_gallery", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: varchar("filename").notNull(),
  originalName: varchar("original_name").notNull(),
  description: text("description"),
  uploadDate: timestamp("upload_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMediaGallerySchema = createInsertSchema(mediaGallery).omit({
  id: true,
  createdAt: true,
  uploadDate: true,
});

export type InsertMediaGallery = z.infer<typeof insertMediaGallerySchema>;
export type MediaGallery = typeof mediaGallery.$inferSelect;
