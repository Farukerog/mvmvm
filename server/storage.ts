import {
  users,
  properties,
  consultants,
  heroImages,
  heroVideos,
  contactSubmissions,
  mediaGallery,
  neighborhoodPrices,
  type User,
  type UpsertUser,
  type Property,
  type InsertProperty,
  type Consultant,
  type InsertConsultant,
  type HeroImage,
  type InsertHeroImage,
  type HeroVideo,
  type InsertHeroVideo,
  type ContactSubmission,
  type InsertContactSubmission,
  type MediaGallery,
  type InsertMediaGallery,
  type NeighborhoodPrice,
  type InsertNeighborhoodPrice,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, gte, sql, and, lt } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Property operations
  getProperties(): Promise<Property[]>;
  getProperty(id: string): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, property: Partial<InsertProperty>): Promise<Property>;
  deleteProperty(id: string): Promise<void>;
  
  // Consultant operations
  getConsultants(): Promise<Consultant[]>;
  getConsultant(id: string): Promise<Consultant | undefined>;
  createConsultant(consultant: InsertConsultant): Promise<Consultant>;
  updateConsultant(id: string, consultant: Partial<InsertConsultant>): Promise<Consultant>;
  deleteConsultant(id: string): Promise<void>;
  
  // Hero Image operations
  getHeroImages(): Promise<HeroImage[]>;
  getHeroImage(id: string): Promise<HeroImage | undefined>;
  createHeroImage(heroImage: InsertHeroImage): Promise<HeroImage>;
  updateHeroImage(id: string, heroImage: Partial<InsertHeroImage>): Promise<HeroImage>;
  deleteHeroImage(id: string): Promise<void>;
  
  // Hero Video operations
  getHeroVideos(): Promise<HeroVideo[]>;
  getHeroVideo(id: string): Promise<HeroVideo | undefined>;
  createHeroVideo(heroVideo: InsertHeroVideo): Promise<HeroVideo>;
  updateHeroVideo(id: string, heroVideo: Partial<InsertHeroVideo>): Promise<HeroVideo>;
  deleteHeroVideo(id: string): Promise<void>;
  
  // Contact Submission operations
  getContactSubmissions(): Promise<ContactSubmission[]>;
  getContactSubmission(id: string): Promise<ContactSubmission | undefined>;
  createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission>;
  markContactSubmissionAsRead(id: string): Promise<ContactSubmission>;
  deleteContactSubmission(id: string): Promise<void>;
  
  // Media Gallery operations
  getMediaGallery(): Promise<MediaGallery[]>;
  getMediaGalleryItem(id: string): Promise<MediaGallery | undefined>;
  createMediaGalleryItem(item: InsertMediaGallery): Promise<MediaGallery>;
  updateMediaGalleryItem(id: string, item: Partial<InsertMediaGallery>): Promise<MediaGallery>;
  deleteMediaGalleryItem(id: string): Promise<void>;
  
  // Neighborhood Price operations
  getNeighborhoodPrices(): Promise<NeighborhoodPrice[]>;
  getNeighborhoodPrice(id: string): Promise<NeighborhoodPrice | undefined>;
  createNeighborhoodPrice(price: InsertNeighborhoodPrice): Promise<NeighborhoodPrice>;
  updateNeighborhoodPrice(id: string, price: Partial<InsertNeighborhoodPrice>): Promise<NeighborhoodPrice>;
  deleteNeighborhoodPrice(id: string): Promise<void>;
  
  // Daily submission limit check
  checkDailySubmissionLimit(ipAddress: string | null, phone: string | null): Promise<{allowed: boolean, message: string}>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Property operations
  async getProperties(): Promise<Property[]> {
    return await db.select().from(properties).orderBy(desc(properties.createdAt));
  }

  async getProperty(id: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const [newProperty] = await db.insert(properties).values(property).returning();
    return newProperty;
  }

  async updateProperty(id: string, property: Partial<InsertProperty>): Promise<Property> {
    const [updatedProperty] = await db
      .update(properties)
      .set({ ...property, updatedAt: new Date() })
      .where(eq(properties.id, id))
      .returning();
    return updatedProperty;
  }

  async deleteProperty(id: string): Promise<void> {
    await db.delete(properties).where(eq(properties.id, id));
  }

  // Consultant operations
  async getConsultants(): Promise<Consultant[]> {
    return await db.select().from(consultants).orderBy(consultants.position, desc(consultants.createdAt));
  }

  async getConsultant(id: string): Promise<Consultant | undefined> {
    const [consultant] = await db.select().from(consultants).where(eq(consultants.id, id));
    return consultant;
  }

  async createConsultant(consultant: InsertConsultant): Promise<Consultant> {
    // Tüm danışmanları al ve pozisyon çakışmasını kontrol et
    const allConsultants = await db.select().from(consultants);
    
    // Belirtilen pozisyon ve sonrasındaki tüm danışmanları 1 pozisyon ileri kaydır
    const toUpdate = allConsultants.filter(c => c.position >= (consultant.position || 0));
    
    for (const cons of toUpdate) {
      await db
        .update(consultants)
        .set({ position: cons.position + 1 })
        .where(eq(consultants.id, cons.id));
    }

    const [newConsultant] = await db.insert(consultants).values(consultant).returning();
    return newConsultant;
  }

  async updateConsultant(id: string, consultant: Partial<InsertConsultant>): Promise<Consultant> {
    // Eğer pozisyon güncelleniyor ise çakışma kontrolü yap
    if (consultant.position !== undefined) {
      const currentConsultant = await this.getConsultant(id);
      
      if (currentConsultant && currentConsultant.position !== consultant.position) {
        // Tüm danışmanları al
        const allConsultants = await db.select().from(consultants);
        
        // Yeni pozisyon ve sonrasındaki danışmanları 1 pozisyon ileri kaydır (kendisi hariç)
        const toUpdate = allConsultants.filter(c => 
          c.position >= (consultant.position || 0) && c.id !== id
        );
        
        for (const cons of toUpdate) {
          await db
            .update(consultants)
            .set({ position: cons.position + 1 })
            .where(eq(consultants.id, cons.id));
        }
      }
    }

    const [updatedConsultant] = await db
      .update(consultants)
      .set({ ...consultant, updatedAt: new Date() })
      .where(eq(consultants.id, id))
      .returning();
    return updatedConsultant;
  }

  async deleteConsultant(id: string): Promise<void> {
    await db.delete(consultants).where(eq(consultants.id, id));
  }

  // Hero Image operations
  async getHeroImages(): Promise<HeroImage[]> {
    return await db.select().from(heroImages).orderBy(heroImages.order, desc(heroImages.createdAt));
  }

  async getHeroImage(id: string): Promise<HeroImage | undefined> {
    const [heroImage] = await db.select().from(heroImages).where(eq(heroImages.id, id));
    return heroImage;
  }

  async createHeroImage(heroImage: InsertHeroImage): Promise<HeroImage> {
    const [newHeroImage] = await db.insert(heroImages).values(heroImage).returning();
    return newHeroImage;
  }

  async updateHeroImage(id: string, heroImage: Partial<InsertHeroImage>): Promise<HeroImage> {
    const [updatedHeroImage] = await db
      .update(heroImages)
      .set({ ...heroImage, updatedAt: new Date() })
      .where(eq(heroImages.id, id))
      .returning();
    return updatedHeroImage;
  }

  async deleteHeroImage(id: string): Promise<void> {
    await db.delete(heroImages).where(eq(heroImages.id, id));
  }

  // Hero Video operations
  async getHeroVideos(): Promise<HeroVideo[]> {
    return await db.select().from(heroVideos).orderBy(desc(heroVideos.createdAt));
  }

  async getHeroVideo(id: string): Promise<HeroVideo | undefined> {
    const [heroVideo] = await db.select().from(heroVideos).where(eq(heroVideos.id, id));
    return heroVideo;
  }

  async createHeroVideo(heroVideo: InsertHeroVideo): Promise<HeroVideo> {
    const [newHeroVideo] = await db.insert(heroVideos).values(heroVideo).returning();
    return newHeroVideo;
  }

  async updateHeroVideo(id: string, heroVideo: Partial<InsertHeroVideo>): Promise<HeroVideo> {
    const [updatedHeroVideo] = await db
      .update(heroVideos)
      .set({ ...heroVideo, updatedAt: new Date() })
      .where(eq(heroVideos.id, id))
      .returning();
    return updatedHeroVideo;
  }

  async deleteHeroVideo(id: string): Promise<void> {
    await db.delete(heroVideos).where(eq(heroVideos.id, id));
  }

  // Contact Submission operations
  async getContactSubmissions(): Promise<ContactSubmission[]> {
    return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  }

  async getContactSubmission(id: string): Promise<ContactSubmission | undefined> {
    const [submission] = await db.select().from(contactSubmissions).where(eq(contactSubmissions.id, id));
    return submission;
  }

  async createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission> {
    const [newSubmission] = await db
      .insert(contactSubmissions)
      .values(submission)
      .returning();
    return newSubmission;
  }

  async markContactSubmissionAsRead(id: string): Promise<ContactSubmission> {
    const [submission] = await db
      .update(contactSubmissions)
      .set({ 
        isRead: true,
        updatedAt: new Date(),
      })
      .where(eq(contactSubmissions.id, id))
      .returning();
    return submission;
  }

  async deleteContactSubmission(id: string): Promise<void> {
    await db.delete(contactSubmissions).where(eq(contactSubmissions.id, id));
  }

  // Media Gallery operations
  async getMediaGallery(): Promise<MediaGallery[]> {
    return await db.select().from(mediaGallery).orderBy(desc(mediaGallery.uploadDate));
  }

  async getMediaGalleryItem(id: string): Promise<MediaGallery | undefined> {
    const [item] = await db.select().from(mediaGallery).where(eq(mediaGallery.id, id));
    return item;
  }

  async createMediaGalleryItem(item: InsertMediaGallery): Promise<MediaGallery> {
    const [newItem] = await db.insert(mediaGallery).values(item).returning();
    return newItem;
  }

  async updateMediaGalleryItem(id: string, item: Partial<InsertMediaGallery>): Promise<MediaGallery> {
    const [updatedItem] = await db
      .update(mediaGallery)
      .set(item)
      .where(eq(mediaGallery.id, id))
      .returning();
    return updatedItem;
  }

  async deleteMediaGalleryItem(id: string): Promise<void> {
    await db.delete(mediaGallery).where(eq(mediaGallery.id, id));
  }

  // Neighborhood Price operations
  async getNeighborhoodPrices(): Promise<NeighborhoodPrice[]> {
    return await db.select().from(neighborhoodPrices).orderBy(neighborhoodPrices.district, neighborhoodPrices.neighborhood);
  }

  async getNeighborhoodPrice(id: string): Promise<NeighborhoodPrice | undefined> {
    const [price] = await db.select().from(neighborhoodPrices).where(eq(neighborhoodPrices.id, id));
    return price;
  }

  async createNeighborhoodPrice(priceData: InsertNeighborhoodPrice): Promise<NeighborhoodPrice> {
    const [newPrice] = await db.insert(neighborhoodPrices).values({
      ...priceData,
      updatedAt: new Date()
    }).returning();
    return newPrice;
  }

  async updateNeighborhoodPrice(id: string, priceData: Partial<InsertNeighborhoodPrice>): Promise<NeighborhoodPrice> {
    const [updatedPrice] = await db.update(neighborhoodPrices)
      .set({
        ...priceData,
        updatedAt: new Date()
      })
      .where(eq(neighborhoodPrices.id, id))
      .returning();
    return updatedPrice;
  }

  async deleteNeighborhoodPrice(id: string): Promise<void> {
    await db.delete(neighborhoodPrices).where(eq(neighborhoodPrices.id, id));
  }

  // Günlük başvuru limiti kontrolü
  async checkDailySubmissionLimit(ipAddress: string | null, phone: string | null): Promise<{allowed: boolean, message: string}> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    try {
      // IP adresine göre kontrol
      let ipCount = 0;
      if (ipAddress) {
        const ipSubmissions = await db
          .select()
          .from(contactSubmissions)
          .where(
            and(
              eq(contactSubmissions.ipAddress, ipAddress),
              gte(contactSubmissions.createdAt, today),
              lt(contactSubmissions.createdAt, tomorrow)
            )
          );
        ipCount = ipSubmissions.length;
      }

      // Telefon numarasına göre kontrol
      let phoneCount = 0;
      if (phone) {
        const phoneSubmissions = await db
          .select()
          .from(contactSubmissions)
          .where(
            and(
              eq(contactSubmissions.phone, phone),
              gte(contactSubmissions.createdAt, today),
              lt(contactSubmissions.createdAt, tomorrow)
            )
          );
        phoneCount = phoneSubmissions.length;
      }

      const maxCount = Math.max(ipCount, phoneCount);
      
      if (maxCount >= 2) {
        return {
          allowed: false,
          message: `Bugün ${maxCount} başvuru yaptınız. Günlük limit 2 başvurudur.`
        };
      }

      return {
        allowed: true,
        message: `${2 - maxCount} başvuru hakkınız kaldı.`
      };
    } catch (error) {
      console.error("Error checking daily submission limit:", error);
      // Hata durumunda başvuruya izin ver
      return {
        allowed: true,
        message: "Limit kontrolü yapılamadı, başvuru kabul edildi."
      };
    }
  }
}

export const storage = new DatabaseStorage();
