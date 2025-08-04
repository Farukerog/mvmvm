import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { smsService } from "./smsService";
import { insertPropertySchema, insertConsultantSchema, insertHeroImageSchema, insertHeroVideoSchema, insertContactSubmissionSchema, insertMediaGallerySchema } from "@shared/schema";
import { analyzeRealEstateWithAI, fetchRealSahibindenData, type PropertyAnalysisRequest } from "./realEstateAnalysis";
import multer from "multer";
import path from "path";
import fs from "fs";

// Setup multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for videos
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|mp4|mov|avi|mkv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype.startsWith('video/');
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {

  
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // SMS Authentication routes
  app.post('/api/admin/send-sms-code', async (req, res) => {
    try {
      const { phoneNumber, userId } = req.body;
      
      if (!phoneNumber || !userId) {
        return res.status(400).json({ message: 'Telefon numarası ve kullanıcı ID gerekli' });
      }

      const result = await smsService.sendSMSCode(phoneNumber, userId);
      
      if (result.success) {
        res.json({ success: true, message: result.message });
      } else {
        res.status(400).json({ success: false, message: result.message });
      }
    } catch (error) {
      console.error('SMS gönderme hatası:', error);
      res.status(500).json({ success: false, message: 'SMS gönderilirken hata oluştu' });
    }
  });

  app.post('/api/admin/verify-sms-code', async (req, res) => {
    try {
      const { code, userId } = req.body;
      
      if (!code || !userId) {
        return res.status(400).json({ message: 'Doğrulama kodu ve kullanıcı ID gerekli' });
      }

      const result = smsService.verifyCode(userId, code);
      
      if (result.success) {
        res.json({ success: true, message: result.message });
      } else {
        res.status(400).json({ success: false, message: result.message });
      }
    } catch (error) {
      console.error('SMS doğrulama hatası:', error);
      res.status(500).json({ success: false, message: 'Doğrulama sırasında hata oluştu' });
    }
  });

  // Property routes
  app.get('/api/properties', async (req, res) => {
    try {
      const properties = await storage.getProperties();
      res.json(properties);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });

  app.get('/api/properties/:id', async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      console.error("Error fetching property:", error);
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });

  app.get('/api/properties/:id', async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      console.error("Error fetching property:", error);
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });

  app.post('/api/properties', async (req: any, res) => {
    try {
      const validatedData = insertPropertySchema.parse(req.body);
      const property = await storage.createProperty(validatedData);
      res.status(201).json(property);
    } catch (error) {
      console.error("Error creating property:", error);
      res.status(400).json({ message: "Failed to create property" });
    }
  });

  app.put('/api/properties/:id', async (req: any, res) => {
    try {
      const validatedData = insertPropertySchema.partial().parse(req.body);
      const property = await storage.updateProperty(req.params.id, validatedData);
      res.json(property);
    } catch (error) {
      console.error("Error updating property:", error);
      res.status(400).json({ message: "Failed to update property" });
    }
  });

  app.patch('/api/properties/:id', async (req: any, res) => {
    try {
      const property = await storage.updateProperty(req.params.id, req.body);
      res.json(property);
    } catch (error) {
      console.error("Error updating property:", error);
      res.status(400).json({ message: "Failed to update property" });
    }
  });

  app.delete('/api/properties/:id', async (req: any, res) => {
    try {
      await storage.deleteProperty(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting property:", error);
      res.status(400).json({ message: "Failed to delete property" });
    }
  });



  // Consultant routes
  app.get('/api/consultants', async (req, res) => {
    try {
      const consultants = await storage.getConsultants();
      res.json(consultants);
    } catch (error) {
      console.error("Error fetching consultants:", error);
      res.status(500).json({ message: "Failed to fetch consultants" });
    }
  });

  app.get('/api/consultants/:id', async (req, res) => {
    try {
      const consultant = await storage.getConsultant(req.params.id);
      if (!consultant) {
        return res.status(404).json({ message: "Consultant not found" });
      }
      res.json(consultant);
    } catch (error) {
      console.error("Error fetching consultant:", error);
      res.status(500).json({ message: "Failed to fetch consultant" });
    }
  });

  app.post('/api/consultants', async (req, res) => {
    try {
      console.log("Request body:", req.body);
      const validatedData = insertConsultantSchema.parse(req.body);
      console.log("Validated data:", validatedData);
      const consultant = await storage.createConsultant(validatedData);
      console.log("Created consultant:", consultant);
      res.status(201).json(consultant);
    } catch (error) {
      console.error("Error creating consultant:", error);
      console.error("Error details:", (error as any).message);
      if ((error as any).issues) {
        console.error("Validation issues:", (error as any).issues);
      }
      res.status(400).json({ 
        message: "Failed to create consultant",
        error: (error as any).message,
        details: (error as any).issues || error
      });
    }
  });

  app.put('/api/consultants/:id', async (req, res) => {
    try {
      const validatedData = insertConsultantSchema.partial().parse(req.body);
      const consultant = await storage.updateConsultant(req.params.id, validatedData);
      res.json(consultant);
    } catch (error) {
      console.error("Error updating consultant:", error as Error);
      res.status(400).json({ message: "Failed to update consultant" });
    }
  });

  app.delete('/api/consultants/:id', async (req, res) => {
    try {
      await storage.deleteConsultant(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting consultant:", error as Error);
      res.status(400).json({ message: "Failed to delete consultant" });
    }
  });

  // Hero Images routes
  app.get('/api/hero-images', async (req, res) => {
    try {
      const heroImages = await storage.getHeroImages();
      res.json(heroImages);
    } catch (error) {
      console.error("Error fetching hero images:", error);
      res.status(500).json({ message: "Failed to fetch hero images" });
    }
  });

  app.post('/api/hero-images', async (req, res) => {
    try {
      const validatedData = insertHeroImageSchema.parse(req.body);
      const heroImage = await storage.createHeroImage(validatedData);
      res.status(201).json(heroImage);
    } catch (error) {
      console.error("Error creating hero image:", error);
      res.status(400).json({ message: "Failed to create hero image" });
    }
  });

  app.put('/api/hero-images/:id', async (req, res) => {
    try {
      const validatedData = insertHeroImageSchema.partial().parse(req.body);
      const heroImage = await storage.updateHeroImage(req.params.id, validatedData);
      res.json(heroImage);
    } catch (error) {
      console.error("Error updating hero image:", error);
      res.status(400).json({ message: "Failed to update hero image" });
    }
  });

  app.delete('/api/hero-images/:id', async (req, res) => {
    try {
      await storage.deleteHeroImage(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting hero image:", error);
      res.status(400).json({ message: "Failed to delete hero image" });
    }
  });

  // Hero Videos routes
  app.get('/api/hero-videos', async (req, res) => {
    try {
      const heroVideos = await storage.getHeroVideos();
      res.json(heroVideos);
    } catch (error) {
      console.error("Error fetching hero videos:", error);
      res.status(500).json({ message: "Failed to fetch hero videos" });
    }
  });

  app.post('/api/hero-videos', async (req, res) => {
    try {
      const validatedData = insertHeroVideoSchema.parse(req.body);
      const heroVideo = await storage.createHeroVideo(validatedData);
      res.status(201).json(heroVideo);
    } catch (error) {
      console.error("Error creating hero video:", error);
      res.status(400).json({ message: "Failed to create hero video" });
    }
  });

  app.put('/api/hero-videos/:id', async (req, res) => {
    try {
      const validatedData = insertHeroVideoSchema.partial().parse(req.body);
      const heroVideo = await storage.updateHeroVideo(req.params.id, validatedData);
      res.json(heroVideo);
    } catch (error) {
      console.error("Error updating hero video:", error);
      res.status(400).json({ message: "Failed to update hero video" });
    }
  });

  app.delete('/api/hero-videos/:id', async (req, res) => {
    try {
      await storage.deleteHeroVideo(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting hero video:", error);
      res.status(400).json({ message: "Failed to delete hero video" });
    }
  });

  // File upload route
  app.post('/api/upload', upload.single('file'), async (req: any, res) => {
    try {

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filename = `${Date.now()}-${req.file.originalname}`;
      const filepath = path.join(uploadsDir, filename);
      
      fs.renameSync(req.file.path, filepath);
      
      const fileUrl = `/uploads/${filename}`;
      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Contact Submission routes
  app.get('/api/contact-submissions', async (req, res) => {
    try {
      const submissions = await storage.getContactSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching contact submissions:", error);
      res.status(500).json({ message: "Failed to fetch contact submissions" });
    }
  });

  app.post('/api/contact-submissions', async (req, res) => {
    try {
      const clientIp = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || null;
      
      const validatedData = insertContactSubmissionSchema.parse(req.body);
      
      // Günlük limit kontrolü (IP ve telefon bazında)
      const dailyLimit = await storage.checkDailySubmissionLimit(clientIp, validatedData.phone);
      if (!dailyLimit.allowed) {
        return res.status(429).json({ 
          message: "Günde en fazla 2 başvuru yapabilirsiniz. Lütfen yarın tekrar deneyin.",
          details: dailyLimit.message
        });
      }
      
      // IP adresini ekleyerek kaydet
      const submissionData = {
        ...validatedData,
        ipAddress: clientIp
      };
      
      const submission = await storage.createContactSubmission(submissionData);
      res.status(201).json(submission);
    } catch (error) {
      console.error("Error creating contact submission:", error);
      res.status(400).json({ message: "Failed to create contact submission" });
    }
  });

  app.patch('/api/contact-submissions/:id/read', async (req, res) => {
    try {
      const submission = await storage.markContactSubmissionAsRead(req.params.id);
      res.json(submission);
    } catch (error) {
      console.error("Error marking submission as read:", error);
      res.status(400).json({ message: "Failed to mark submission as read" });
    }
  });

  app.delete('/api/contact-submissions/:id', async (req, res) => {
    try {
      await storage.deleteContactSubmission(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting contact submission:", error);
      res.status(400).json({ message: "Failed to delete contact submission" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Media Gallery routes
  app.get('/api/media-gallery', async (req, res) => {
    try {
      const mediaItems = await storage.getMediaGallery();
      res.json(mediaItems);
    } catch (error) {
      console.error("Error fetching media gallery:", error);
      res.status(500).json({ message: "Failed to fetch media gallery" });
    }
  });

  app.post('/api/media-gallery', async (req, res) => {
    try {
      const validatedData = insertMediaGallerySchema.parse(req.body);
      const mediaItem = await storage.createMediaGalleryItem(validatedData);
      res.status(201).json(mediaItem);
    } catch (error) {
      console.error("Error creating media gallery item:", error);
      res.status(400).json({ message: "Failed to create media gallery item" });
    }
  });

  app.put('/api/media-gallery/:id', async (req, res) => {
    try {
      const validatedData = insertMediaGallerySchema.partial().parse(req.body);
      const mediaItem = await storage.updateMediaGalleryItem(req.params.id, validatedData);
      res.json(mediaItem);
    } catch (error) {
      console.error("Error updating media gallery item:", error);
      res.status(400).json({ message: "Failed to update media gallery item" });
    }
  });

  app.delete('/api/media-gallery/:id', async (req, res) => {
    try {
      await storage.deleteMediaGalleryItem(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting media gallery item:", error);
      res.status(400).json({ message: "Failed to delete media gallery item" });
    }
  });

  // Gerçek Sahibinden ilanlarını getir
  app.post('/api/fetch-real-listings', async (req, res) => {
    try {
      const { location, propertyType, area, roomCount } = req.body;
      
      if (!location || !propertyType || !area || !roomCount) {
        return res.status(400).json({ 
          message: "Gerekli alanlar eksik: location, propertyType, area, roomCount" 
        });
      }

      const analysisRequest: PropertyAnalysisRequest = {
        location,
        propertyType,
        area,
        roomCount
      };

      console.log("Gerçek Sahibinden ilanları çekiliyor:", analysisRequest);
      
      const realListings = await fetchRealSahibindenData(analysisRequest);
      
      console.log("Gerçek ilanlar alındı:", realListings.length, "adet");
      
      res.json({ listings: realListings });
    } catch (error) {
      console.error('Sahibinden veri çekme hatası:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Güncel veriler alınamadı' 
      });
    }
  });

  // AI Real Estate Analysis endpoint
  app.post('/api/ai-analysis', async (req, res) => {
    try {
      const analysisRequest: PropertyAnalysisRequest = {
        location: req.body.location || '',
        propertyType: req.body.propertyType || '',
        area: req.body.area || '',
        roomCount: req.body.roomCount || '',
        buildingAge: req.body.buildingAge,
        floor: req.body.floor,
        heating: req.body.heating
      };

      // Validate required fields
      if (!analysisRequest.location || !analysisRequest.propertyType || !analysisRequest.area || !analysisRequest.roomCount) {
        return res.status(400).json({ 
          message: "Konum, emlak tipi, alan ve oda sayısı zorunlu alanlarıdır" 
        });
      }

      console.log("AI analiz başlatılıyor:", analysisRequest);
      
      // Direkt mahalle bazlı analiz yap
      const analysisResult = await analyzeRealEstateWithAI(analysisRequest);
      
      console.log("AI analiz tamamlandı:", {
        estimatedValue: analysisResult.estimatedValue,
        confidence: analysisResult.confidence,
        comparablesCount: analysisResult.comparables.length
      });

      // Analiz sonucunu döndür
      res.json(analysisResult);
    } catch (error) {
      console.error("AI analiz hatası:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "AI analiz sırasında hata oluştu" 
      });
    }
  });

  // Neighborhood Prices Routes
  app.get('/api/neighborhood-prices', async (req, res) => {
    try {
      const prices = await storage.getNeighborhoodPrices();
      res.json(prices);
    } catch (error) {
      console.error("Error fetching neighborhood prices:", error);
      res.status(500).json({ message: "Failed to fetch neighborhood prices" });
    }
  });

  app.post('/api/neighborhood-prices', async (req, res) => {
    try {
      const priceData = req.body;
      const newPrice = await storage.createNeighborhoodPrice(priceData);
      res.status(201).json(newPrice);
    } catch (error) {
      console.error("Error creating neighborhood price:", error);
      res.status(500).json({ message: "Failed to create neighborhood price" });
    }
  });

  app.put('/api/neighborhood-prices/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const priceData = req.body;
      const updatedPrice = await storage.updateNeighborhoodPrice(id, priceData);
      res.json(updatedPrice);
    } catch (error) {
      console.error("Error updating neighborhood price:", error);
      res.status(500).json({ message: "Failed to update neighborhood price" });
    }
  });

  app.delete('/api/neighborhood-prices/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNeighborhoodPrice(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting neighborhood price:", error);
      res.status(500).json({ message: "Failed to delete neighborhood price" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
