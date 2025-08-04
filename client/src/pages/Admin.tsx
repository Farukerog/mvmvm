import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, Edit, Plus, Upload, X, Lock, Eye, EyeOff, Home, Bath, Square, MessageSquare, Check, Trash, Search, Star, Smartphone, ArrowLeft, AlertTriangle } from "lucide-react";
import PropertyForm from "@/components/PropertyForm";

interface ConsultantInterface {
  id: string;
  name: string;
  title: string;
  phone: string;
  email: string;
  bio: string;
  imageUrl?: string;
  position: number;
}

interface HeroImageInterface {
  id: string;
  imageUrl: string;
  title?: string;
  order: number;
}

interface PropertyInterface {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  brutArea: number;
  netArea: number;
  propertyType: string;
  status: string;
  imageUrl?: string;
  images?: string[];
  consultantId?: string;
  rooms?: number;
  bathrooms?: number;
  referenceNo?: string;
  consultant?: ConsultantInterface;
  isFeatured?: boolean;
  createdAt?: string;
}

interface ContactSubmissionInterface {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NeighborhoodPriceInterface {
  id: string;
  district: string;
  neighborhood: string;
  buildingAge: string;
  pricePerSqm: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MediaGalleryInterface {
  id: string;
  filename: string;
  originalName: string;
  description?: string;
  uploadDate: string;
  createdAt: string;
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Admin login state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({
    username: "",
    password: ""
  });
  
  // Security state - Failed login attempts
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockEndTime, setBlockEndTime] = useState<number | null>(null);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  
  // Tab Authentication state
  const [tabAuthRequired, setTabAuthRequired] = useState(false);
  const [tabPassword, setTabPassword] = useState("");
  const [tabVerified, setTabVerified] = useState(false);
  const [currentTab, setCurrentTab] = useState("properties");
  const [targetTab, setTargetTab] = useState("");
  const [showTabPassword, setShowTabPassword] = useState(false);
  
  // Tab şifresi
  const TAB_PASSWORD = "mvmadmin2024";
  
  // Consultant form state
  const [consultantForm, setConsultantForm] = useState({
    name: "",
    title: "",
    phone: "",
    email: "",
    bio: "",
    imageUrl: "",
    position: 0
  });
  const [editingConsultant, setEditingConsultant] = useState<string | null>(null);
  const [consultantImageFile, setConsultantImageFile] = useState<File | null>(null);
  const [consultantImagePreview, setConsultantImagePreview] = useState<string | null>(null);
  const [uploadingConsultantImage, setUploadingConsultantImage] = useState(false);
  
  // Property form state
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyInterface | null>(null);
  
  // Neighborhood prices state
  const [priceForm, setPriceForm] = useState({
    district: "",
    neighborhood: "",
    buildingAge: "",
    pricePerSqm: ""
  });
  const [editingPrice, setEditingPrice] = useState<NeighborhoodPriceInterface | null>(null);
  const [bulkImportData, setBulkImportData] = useState("");
  const [showBulkImport, setShowBulkImport] = useState(false);

  // Hero image form state
  const [heroImageForm, setHeroImageForm] = useState({
    imageUrl: "",
    title: "",
    order: 1
  });
  const [editingHeroImage, setEditingHeroImage] = useState<string | null>(null);
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [heroImagePreview, setHeroImagePreview] = useState<string | null>(null);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);

  // Hero video form state
  const [heroVideoForm, setHeroVideoForm] = useState({
    videoUrl: "",
    title: "",
    description: ""
  });
  const [editingHeroVideo, setEditingHeroVideo] = useState<string | null>(null);
  const [heroVideoFile, setHeroVideoFile] = useState<File | null>(null);
  const [heroVideoPreview, setHeroVideoPreview] = useState<string | null>(null);
  const [uploadingHeroVideo, setUploadingHeroVideo] = useState(false);

  // Check if already logged in and security status
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken === 'mvmadmin2024') {
      setIsLoggedIn(true);
    }
    
    // Check for blocked status
    const blockedUntil = localStorage.getItem('adminBlockedUntil');
    const attempts = localStorage.getItem('adminFailedAttempts');
    
    if (blockedUntil) {
      const blockTime = parseInt(blockedUntil);
      const now = Date.now();
      
      if (now < blockTime) {
        setIsBlocked(true);
        setBlockEndTime(blockTime);
        setFailedAttempts(attempts ? parseInt(attempts) : 0);
      } else {
        // Block expired, clear data
        localStorage.removeItem('adminBlockedUntil');
        localStorage.removeItem('adminFailedAttempts');
      }
    } else if (attempts) {
      setFailedAttempts(parseInt(attempts));
    }
  }, []);

  // Fetch consultants
  const { data: consultants = [] } = useQuery<ConsultantInterface[]>({
    queryKey: ["/api/consultants"],
  });

  // Fetch properties
  const { data: properties = [] } = useQuery<PropertyInterface[]>({
    queryKey: ["/api/properties"],
  });

  // Fetch hero images
  const { data: heroImages = [] } = useQuery<HeroImageInterface[]>({
    queryKey: ["/api/hero-images"],
  });

  // Fetch hero videos
  const { data: heroVideos = [] } = useQuery<any[]>({
    queryKey: ["/api/hero-videos"],
  });

  // Fetch contact submissions
  const { data: contactSubmissions = [] } = useQuery<ContactSubmissionInterface[]>({
    queryKey: ['/api/contact-submissions'],
  });

  // Fetch neighborhood prices
  const { data: neighborhoodPrices = [] } = useQuery<NeighborhoodPriceInterface[]>({
    queryKey: ['/api/neighborhood-prices'],
  });

  // Fetch media gallery
  const { data: mediaGallery = [] } = useQuery<MediaGalleryInterface[]>({
    queryKey: ['/api/media-gallery'],
  });

  // Upload image mutation
  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      return await response.json();
    }
  });

  // Upload video mutation
  const uploadVideoMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        throw new Error('Video upload failed');
      }
      return await response.json();
    }
  });

  // Consultant mutations
  const createConsultantMutation = useMutation({
    mutationFn: async (data: Omit<ConsultantInterface, "id">) => {
      console.log("Creating consultant with data:", data);
      
      let finalData = { ...data };
      
      // Upload image if file is selected
      if (consultantImageFile) {
        setUploadingConsultantImage(true);
        try {
          console.log("Uploading image file:", consultantImageFile.name);
          const uploadResult = await uploadImageMutation.mutateAsync(consultantImageFile);
          console.log("Image upload result:", uploadResult);
          finalData.imageUrl = uploadResult.url;
        } catch (error: any) {
          console.error("Image upload failed:", error);
          throw new Error("Resim yüklenemedi: " + (error?.message || error));
        } finally {
          setUploadingConsultantImage(false);
        }
      }

      console.log("Sending final data to API:", finalData);
      const response = await apiRequest("POST", "/api/consultants", finalData);
      const result = await response.json();
      console.log("API response:", result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consultants"] });
      resetConsultantForm();
      setConsultantImageFile(null);
      toast({ title: "Danışman başarıyla eklendi" });
    },
    onError: (error: any) => {
      console.error("Create consultant error:", error);
      const errorMessage = error?.message || "Danışman eklenirken hata oluştu";
      const details = error?.details || error?.error || "";
      toast({ 
        title: "Hata", 
        description: `${errorMessage}${details ? ` - ${details}` : ""}`, 
        variant: "destructive" 
      });
    },
  });

  const updateConsultantMutation = useMutation({
    mutationFn: async (data: ConsultantInterface) => {
      const response = await apiRequest("PUT", `/api/consultants/${data.id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consultants"] });
      resetConsultantForm();
      toast({ title: "Danışman başarıyla güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Danışman güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const deleteConsultantMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/consultants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consultants"] });
      toast({ title: "Danışman başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Danışman silinirken hata oluştu", variant: "destructive" });
    },
  });

  // Property mutations
  const deletePropertyMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/properties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({ title: "İlan başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "İlan silinirken hata oluştu", variant: "destructive" });
    },
  });

  const togglePropertyStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiRequest("PATCH", `/api/properties/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({ title: "İlan durumu güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "İlan durumu güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const togglePropertyFeaturedMutation = useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) => 
      apiRequest("PATCH", `/api/properties/${id}`, { isFeatured }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({ title: "Öne çıkan durum güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Öne çıkan durum güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  // Hero image mutations
  const createHeroImageMutation = useMutation({
    mutationFn: async (data: Omit<HeroImageInterface, "id">) => {
      let finalData = { ...data };
      
      // Upload image if file is selected
      if (heroImageFile) {
        setUploadingHeroImage(true);
        try {
          const uploadResult = await uploadImageMutation.mutateAsync(heroImageFile);
          finalData.imageUrl = uploadResult.url;
        } catch (error: any) {
          throw new Error("Görsel yüklenemedi: " + (error?.message || error));
        } finally {
          setUploadingHeroImage(false);
        }
      }

      const response = await apiRequest("POST", "/api/hero-images", finalData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      resetHeroImageForm();
      toast({ title: "Görsel başarıyla eklendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Görsel eklenirken hata oluştu", variant: "destructive" });
    },
  });

  const updateHeroImageMutation = useMutation({
    mutationFn: async (data: HeroImageInterface) => {
      const response = await apiRequest("PUT", `/api/hero-images/${data.id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      resetHeroImageForm();
      toast({ title: "Görsel başarıyla güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Görsel güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const deleteHeroImageMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/hero-images/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({ title: "Görsel başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Görsel silinirken hata oluştu", variant: "destructive" });
    },
  });

  // Hero video mutations
  const createHeroVideoMutation = useMutation({
    mutationFn: async (data: any) => {
      let finalData = { ...data };
      
      // Upload video if file is selected
      if (heroVideoFile) {
        setUploadingHeroVideo(true);
        try {
          const uploadResult = await uploadVideoMutation.mutateAsync(heroVideoFile);
          finalData.videoUrl = uploadResult.url;
        } catch (error: any) {
          throw new Error("Video yüklenemedi: " + (error?.message || error));
        } finally {
          setUploadingHeroVideo(false);
        }
      }

      const response = await apiRequest("POST", "/api/hero-videos", finalData);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      resetHeroVideoForm();
      toast({ title: "Video başarıyla eklendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Video eklenirken hata oluştu", variant: "destructive" });
    },
  });

  const updateHeroVideoMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/hero-videos/${data.id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      resetHeroVideoForm();
      toast({ title: "Video başarıyla güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Video güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const deleteHeroVideoMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/hero-videos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      toast({ title: "Video başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Video silinirken hata oluştu", variant: "destructive" });
    },
  });

  // Media gallery delete mutation
  const deleteMediaMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/media-gallery/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media-gallery"] });
      toast({ title: "Fotoğraf başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Fotoğraf silinirken hata oluştu", variant: "destructive" });
    },
  });

  // Contact submission mutations
  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("PATCH", `/api/contact-submissions/${id}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-submissions'] });
      toast({ title: "Mesaj okundu olarak işaretlendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Mesaj güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const deleteContactSubmissionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/contact-submissions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contact-submissions'] });
      toast({ title: "Mesaj başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Mesaj silinirken hata oluştu", variant: "destructive" });
    },
  });

  // Neighborhood price mutations
  const createPriceMutation = useMutation({
    mutationFn: async (priceData: any) => {
      const response = await apiRequest("POST", "/api/neighborhood-prices", priceData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/neighborhood-prices'] });
      setPriceForm({ district: "", neighborhood: "", buildingAge: "", pricePerSqm: "" });
      toast({ title: "Mahalle fiyatı başarıyla eklendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Mahalle fiyatı eklenirken hata oluştu", variant: "destructive" });
    },
  });

  const updatePriceMutation = useMutation({
    mutationFn: async ({ id, priceData }: { id: string; priceData: any }) => {
      const response = await apiRequest("PUT", `/api/neighborhood-prices/${id}`, priceData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/neighborhood-prices'] });
      setEditingPrice(null);
      setPriceForm({ district: "", neighborhood: "", buildingAge: "", pricePerSqm: "" });
      toast({ title: "Mahalle fiyatı başarıyla güncellendi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Mahalle fiyatı güncellenirken hata oluştu", variant: "destructive" });
    },
  });

  const deletePriceMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/neighborhood-prices/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/neighborhood-prices'] });
      toast({ title: "Mahalle fiyatı başarıyla silindi" });
    },
    onError: () => {
      toast({ title: "Hata", description: "Mahalle fiyatı silinirken hata oluştu", variant: "destructive" });
    },
  });

  const resetConsultantForm = () => {
    setConsultantForm({
      name: "",
      title: "",
      phone: "",
      email: "",
      bio: "",
      imageUrl: "",
      position: consultants.length
    });
    setEditingConsultant(null);
    setConsultantImageFile(null);
    setConsultantImagePreview(null);
  };

  const resetHeroImageForm = () => {
    setHeroImageForm({
      imageUrl: "",
      title: "",
      order: 1
    });
    setEditingHeroImage(null);
    setHeroImageFile(null);
    setHeroImagePreview(null);
  };

  const handleHeroImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setHeroImageFile(file);
      const imageUrl = URL.createObjectURL(file);
      setHeroImagePreview(imageUrl);
      // Don't set the form imageUrl here since we'll use the uploaded URL
    }
  };

  const resetHeroVideoForm = () => {
    setHeroVideoForm({
      videoUrl: "",
      title: "",
      description: ""
    });
    setEditingHeroVideo(null);
    setHeroVideoFile(null);
    setHeroVideoPreview(null);
  };

  // Neighborhood pricing helper functions
  const handlePriceSubmit = () => {
    if (!priceForm.district || !priceForm.neighborhood || !priceForm.buildingAge || !priceForm.pricePerSqm) {
      toast({ title: "Hata", description: "Tüm alanları doldurun", variant: "destructive" });
      return;
    }

    const priceData = {
      district: priceForm.district,
      neighborhood: priceForm.neighborhood,
      buildingAge: priceForm.buildingAge,
      pricePerSqm: parseInt(priceForm.pricePerSqm),
      isActive: true
    };

    if (editingPrice) {
      updatePriceMutation.mutate({ id: editingPrice.id, priceData });
    } else {
      createPriceMutation.mutate(priceData);
    }
  };

  const handleEditPrice = (price: NeighborhoodPriceInterface) => {
    setEditingPrice(price);
    setPriceForm({
      district: price.district,
      neighborhood: price.neighborhood,
      buildingAge: price.buildingAge,
      pricePerSqm: price.pricePerSqm.toString()
    });
  };

  const handleCancelPriceEdit = () => {
    setEditingPrice(null);
    setPriceForm({ district: "", neighborhood: "", buildingAge: "", pricePerSqm: "" });
  };

  // Districts and neighborhoods data
  const districtData = {
    "Meram": [
      "Araplar", "Atalar", "Aşkan", "Bahçelievler", "Beyhekim", "Büyükşehir", "Dumlupınar",
      "Emirgazi", "Erdem", "Gergis", "Göztepe", "Gümrük", "Günyüzü", "Hıdırbey", "Hisar",
      "İçerişehir", "Karahöyük", "Karaönder", "Kışla", "Konur", "Köyceğiz", "Lalebahçe",
      "Mer", "Muhsinbey", "Necmettin Erbakan", "Orta", "Ovakavağı", "Özgül", "Pirimehmet",
      "Şafak", "Şeker", "Şükraniye", "Tebrizkent", "Topraklık", "Turizm", "Uluırmak",
      "Unutkan", "Üçler", "Vakvak", "Veysel Karani", "Yenişehir", "Yunus Emre"
    ],
    "Selçuklu": [
      "Açıksöz", "Altın", "Avedik", "Aziziye", "Büyükkaşıkçı", "Celaliye", "Değirmendere",
      "Denli", "Fetih", "Fırıncılar", "Gaziler", "Güzelbahçe", "Hacıcelebi", "Hanaybaşı",
      "Horozluhan", "İhsaniye", "İsmet Paşa", "Karatay", "Kasımpaşa", "Kavgacı", "Konevi",
      "Korucuk", "Küçüksincan", "Maltepe", "Matbaacılar", "Merkez", "Nişantaş", "Okçular",
      "Parsana", "Pınarbaşı", "Pınarkent", "Eski Sille", "Sille Ak", "Sirçalı", "Şeyh Şamil",
      "Şıhlar", "Tahrip", "Tavus", "Yazır", "Yeni Meram", "Yenimahalle", "Yeşiltepe"
    ],
    "Karatay": [
      "Aksinne", "Alevli", "Ateşbazı", "Büyükburunti", "Cölle", "Dere", "Doğanhisar",
      "Dutlu", "Ekinciler", "Emek", "Fethiye", "Hacısadık", "Hocacihan", "Karlık",
      "Kayacık", "Kuruköprü", "Ovabayırı", "Pancar", "Pütürge", "Sahibiata", "Sazlıca",
      "Şükran", "Tahir", "Tayfur", "Tepecik", "Ümraniye", "Yazı", "Yeni"
    ]
  };

  const buildingAges = [
    "0 (Sıfır Bina)",
    "1-5 yıl",
    "6-10 yıl", 
    "11-15 yıl",
    "16-20 yıl",
    "21-25 yıl",
    "26-30 yıl",
    "31+ yıl"
  ];

  // Bulk import functions
  const handleBulkImport = () => {
    if (!bulkImportData.trim()) {
      toast({ title: "Hata", description: "Lütfen veri girin", variant: "destructive" });
      return;
    }

    const lines = bulkImportData.trim().split('\n');
    const prices = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(',').map(p => p.trim());
      if (parts.length !== 4) {
        toast({ 
          title: "Hata", 
          description: `Satır ${i + 1}: 4 sütun olmalı (İlçe,Mahalle,Bina Yaşı,Fiyat)`, 
          variant: "destructive" 
        });
        return;
      }
      
      const [district, neighborhood, buildingAge, priceStr] = parts;
      const price = parseInt(priceStr);
      
      if (!district || !neighborhood || !buildingAge || isNaN(price)) {
        toast({ 
          title: "Hata", 
          description: `Satır ${i + 1}: Geçersiz veri`, 
          variant: "destructive" 
        });
        return;
      }
      
      prices.push({ district, neighborhood, buildingAge, pricePerSqm: price, isActive: true });
    }
    
    // Toplu ekleme
    Promise.all(prices.map(priceData => 
      fetch('/api/neighborhood-prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(priceData)
      })
    )).then(() => {
      queryClient.invalidateQueries({ queryKey: ['/api/neighborhood-prices'] });
      setBulkImportData("");
      setShowBulkImport(false);
      toast({ title: "Başarılı", description: `${prices.length} fiyat eklendi` });
    }).catch(() => {
      toast({ title: "Hata", description: "Toplu ekleme sırasında hata oluştu", variant: "destructive" });
    });
  };

  const handleHeroVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setHeroVideoFile(file);
      const videoUrl = URL.createObjectURL(file);
      setHeroVideoPreview(videoUrl);
      // Don't set the form videoUrl here since we'll use the uploaded URL
    }
  };

  const handleConsultantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingConsultant) {
      updateConsultantMutation.mutate({
        id: editingConsultant,
        ...consultantForm
      });
    } else {
      createConsultantMutation.mutate(consultantForm);
    }
  };

  const handleHeroImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingHeroImage) {
      updateHeroImageMutation.mutate({
        id: editingHeroImage,
        ...heroImageForm
      });
    } else {
      createHeroImageMutation.mutate(heroImageForm);
    }
  };

  const editConsultant = (consultant: ConsultantInterface) => {
    setConsultantForm({
      name: consultant.name,
      title: consultant.title,
      phone: consultant.phone,
      email: consultant.email,
      bio: consultant.bio,
      imageUrl: consultant.imageUrl || "",
      position: consultant.position
    });
    setEditingConsultant(consultant.id);
  };

  const editHeroImage = (heroImage: HeroImageInterface) => {
    setHeroImageForm({
      imageUrl: heroImage.imageUrl,
      title: heroImage.title || "",
      order: heroImage.order
    });
    setEditingHeroImage(heroImage.id);
  };

  const handleHeroVideoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingHeroVideo) {
      updateHeroVideoMutation.mutate({
        id: editingHeroVideo,
        ...heroVideoForm
      });
    } else {
      createHeroVideoMutation.mutate(heroVideoForm);
    }
  };

  const editHeroVideo = (video: any) => {
    setHeroVideoForm({
      videoUrl: video.videoUrl,
      title: video.title || "",
      description: video.description || ""
    });
    setEditingHeroVideo(video.id);
  };

  // Property helper functions
  const openPropertyForm = (property?: PropertyInterface) => {
    setEditingProperty(property || null);
    setShowPropertyForm(true);
  };

  const closePropertyForm = () => {
    setShowPropertyForm(false);
    setEditingProperty(null);
  };

  const getPropertyTypeText = (type: string) => {
    const types: { [key: string]: string } = {
      apartment: "Daire",
      house: "Ev", 
      office: "Ofis",
      land: "Arsa",
      commercial: "Ticari"
    };
    return types[type] || type;
  };

  const getStatusText = (status: string) => {
    const statuses: { [key: string]: string } = {
      active: "Aktif",
      sold: "Satıldı",
      rented: "Kiralandı", 
      pending: "Beklemede"
    };
    return statuses[status] || status;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if blocked
    if (isBlocked && blockEndTime) {
      const remainingTime = Math.ceil((blockEndTime - Date.now()) / (1000 * 60 * 60)); // hours
      toast({ 
        title: "Erişim Engellendi", 
        description: `Çok fazla başarısız giriş denemesi. ${remainingTime} saat sonra tekrar deneyin.`, 
        variant: "destructive" 
      });
      return;
    }
    
    if (loginForm.username === "mvmgayrimenkul" && loginForm.password === "mvmmvm123") {
      // Successful login - clear failed attempts
      localStorage.removeItem('adminFailedAttempts');
      localStorage.removeItem('adminBlockedUntil');
      localStorage.setItem('adminToken', 'mvmadmin2024');
      setIsLoggedIn(true);
      setFailedAttempts(0);
      setIsBlocked(false);
      setBlockEndTime(null);
      toast({ title: "Giriş başarılı", description: "Admin paneline hoş geldiniz" });
    } else {
      // Failed login - increment attempts
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      localStorage.setItem('adminFailedAttempts', newAttempts.toString());
      
      if (newAttempts >= 5) {
        // Block for 24 hours
        const blockUntil = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
        localStorage.setItem('adminBlockedUntil', blockUntil.toString());
        setIsBlocked(true);
        setBlockEndTime(blockUntil);
        
        toast({ 
          title: "Erişim Engellendi", 
          description: "5 başarısız giriş denemesi. 24 saat boyunca erişim engellenmiştir.", 
          variant: "destructive" 
        });
      } else {
        const remainingAttempts = 5 - newAttempts;
        toast({ 
          title: "Giriş başarısız", 
          description: `Kullanıcı adı veya şifre hatalı. ${remainingAttempts} deneme hakkınız kaldı.`, 
          variant: "destructive" 
        });
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setLoginForm({ username: "", password: "" });
    toast({ title: "Çıkış yapıldı" });
  };

  const handleGoHome = () => {
    // Logout işlemi yap ve ana sayfaya yönlendir
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setTabVerified(false);
    setLoginForm({ username: "", password: "" });
    toast({ title: "Ana sayfaya yönlendiriliyorsunuz" });
    // Ana sayfaya yönlendir
    window.location.href = "/";
  };

  const handleConsultantImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setConsultantImageFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (event) => {
        setConsultantImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeConsultantImagePreview = () => {
    setConsultantImageFile(null);
    setConsultantImagePreview(null);
  };

  // Tab Authentication Functions
  const verifyTabPassword = () => {
    if (tabPassword === TAB_PASSWORD) {
      setTabVerified(true);
      setTabAuthRequired(false);
      setCurrentTab(targetTab);
      setTabPassword("");
      setShowTabPassword(false);
      toast({ title: "Doğrulama Başarılı", description: "Tüm sekmelere erişim sağlandı" });
    } else {
      toast({ title: "Hata", description: "Şifre hatalı", variant: "destructive" });
      setTabPassword("");
      setShowTabPassword(false);
    }
  };

  const handleTabChange = (value: string) => {
    if (value !== "properties" && value !== "neighborhood-prices" && !tabVerified) {
      setTargetTab(value);
      setTabAuthRequired(true);
    } else {
      setCurrentTab(value);
    }
  };

  // Login screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto w-12 h-12 bg-mvm-yellow rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6 text-black" />
            </div>
            <div>
              <CardTitle className="text-2xl">Admin Paneli</CardTitle>
              <p className="text-gray-600">MVM Gayrimenkul yönetim sistemi</p>
            </div>
          </CardHeader>
          <CardContent>
            {isBlocked && blockEndTime && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-medium">Erişim Engellendi</span>
                </div>
                <p className="text-red-700 text-sm mt-1">
                  5 başarısız giriş denemesi nedeniyle erişim engellenmiştir. 
                  {Math.ceil((blockEndTime - Date.now()) / (1000 * 60 * 60))} saat sonra tekrar deneyin.
                </p>
              </div>
            )}
            
            {failedAttempts > 0 && failedAttempts < 5 && !isBlocked && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 text-yellow-800">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-medium">Uyarı</span>
                </div>
                <p className="text-yellow-700 text-sm mt-1">
                  {failedAttempts} başarısız giriş denemesi. {5 - failedAttempts} deneme hakkınız kaldı.
                </p>
              </div>
            )}
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Kullanıcı Adı</label>
                <Input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  placeholder="Kullanıcı adınızı girin"
                  required
                  disabled={isBlocked}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Şifre</label>
                <Input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="Şifrenizi girin"
                  required
                  disabled={isBlocked}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-mvm-yellow text-black hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isBlocked}
              >
                {isBlocked ? "Erişim Engellendi" : "Giriş Yap"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Admin Paneli</h1>
            <p className="text-gray-600">MVM Gayrimenkul yönetim paneli</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button 
              onClick={handleGoHome}
              variant="outline"
              className="text-mvm-yellow border-mvm-yellow hover:bg-yellow-50 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Sayfa
            </Button>
            <Button 
              onClick={handleLogout}
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
            >
              Çıkış Yap
            </Button>
          </div>
        </div>

        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1 h-auto">
            <TabsTrigger value="properties" className="text-xs sm:text-sm">İlanlar</TabsTrigger>
            <TabsTrigger value="consultants" className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Danışmanlar</span>
              <span className="sm:hidden">Danışman</span>
              {!tabVerified && " 🔒"}
            </TabsTrigger>
            <TabsTrigger value="hero-images" className="text-xs sm:text-sm">
              <span className="hidden lg:inline">Ana Sayfa Görselleri</span>
              <span className="lg:hidden">Görseller</span>
              {!tabVerified && " 🔒"}
            </TabsTrigger>
            <TabsTrigger value="hero-videos" className="text-xs sm:text-sm">
              <span className="hidden lg:inline">Ana Sayfa Videoları</span>
              <span className="lg:hidden">Videolar</span>
              {!tabVerified && " 🔒"}
            </TabsTrigger>
            <TabsTrigger value="neighborhood-prices" className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Fiyat Yönetimi</span>
              <span className="sm:hidden">Fiyat</span>
            </TabsTrigger>
            <TabsTrigger value="media" className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Medya Galerisi</span>
              <span className="sm:hidden">Medya</span>
              {!tabVerified && " 🔒"}
            </TabsTrigger>
            <TabsTrigger value="contact-submissions" className="text-xs sm:text-sm">
              <div className="flex items-center space-x-1">
                <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Mesajlar</span>
                <span className="sm:hidden">Mesaj</span>
                {!tabVerified && " 🔒"}
                {contactSubmissions.filter(sub => !sub.isRead).length > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-1 py-0.5 min-w-[16px] text-center leading-none">
                    {contactSubmissions.filter(sub => !sub.isRead).length}
                  </span>
                )}
              </div>
            </TabsTrigger>
          </TabsList>

          {/* Properties Tab */}
          <TabsContent value="properties" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <h2 className="text-xl font-semibold">İlan Yönetimi</h2>
              <Button 
                onClick={() => openPropertyForm()}
                className="bg-mvm-yellow text-black hover:bg-yellow-500 w-full sm:w-auto"
              >
                <Plus className="w-4 h-4 mr-2" />
                Yeni İlan Ekle
              </Button>
            </div>

            {/* Arama Kutusu */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="İlan başlığı veya referans numarası ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid gap-4">
              {properties
                .filter(property => 
                  !searchTerm || 
                  property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  (property.referenceNo && property.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()))
                )
                .sort((a, b) => {
                  // Öne çıkan ilanlar önce
                  if (a.isFeatured && !b.isFeatured) return -1;
                  if (!a.isFeatured && b.isFeatured) return 1;
                  // Sonra tarihe göre (yeni önce)
                  return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
                })
                .map((property) => {
                const consultant = consultants.find(c => c.id === property.consultantId);
                return (
                  <Card key={property.id} className="border-l-4 border-l-mvm-yellow">
                    <CardContent className="p-4">
                      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                        <div className="flex flex-col sm:flex-row gap-4 flex-1">
                          {property.imageUrl && (
                            <img 
                              src={property.imageUrl} 
                              alt={property.title}
                              className="w-full sm:w-24 h-48 sm:h-24 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{property.title}</h3>
                              <span className={`px-2 py-1 rounded text-xs font-medium self-start ${
                                property.status === 'active' ? 'bg-green-100 text-green-800' :
                                property.status === 'sold' ? 'bg-red-100 text-red-800' :
                                property.status === 'rented' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {getStatusText(property.status)}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-gray-500 mb-2">
                              <div className="flex items-center gap-1">
                                <span className="font-medium text-lg text-mvm-yellow">{formatPrice(property.price)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Square className="w-4 h-4" />
                                {property.brutArea}m² / {property.netArea}m²
                              </div>
                              {property.rooms && (
                                <div className="flex items-center gap-1">
                                  <Home className="w-4 h-4" />
                                  {property.rooms} oda
                                </div>
                              )}
                              {property.bathrooms && (
                                <div className="flex items-center gap-1">
                                  <Bath className="w-4 h-4" />
                                  {property.bathrooms} banyo
                                </div>
                              )}
                              <span>{getPropertyTypeText(property.propertyType)}</span>
                              <span className="truncate">{property.location}</span>
                              {property.referenceNo && <span>Ref: {property.referenceNo}</span>}
                            </div>

                            {consultant && (
                              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                {consultant.imageUrl && (
                                  <img 
                                    src={consultant.imageUrl}
                                    alt={consultant.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                )}
                                <div>
                                  <p className="text-sm font-medium">{consultant.name}</p>
                                  <p className="text-xs text-gray-500">{consultant.title}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-row lg:flex-col gap-2 justify-end">
                          {/* Öne Çıkar/Kaldır Butonu */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => togglePropertyFeaturedMutation.mutate({
                              id: property.id,
                              isFeatured: !property.isFeatured
                            })}
                            className={`${
                              property.isFeatured 
                                ? 'border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white' 
                                : 'border-gray-300 text-gray-500 hover:bg-gray-100'
                            }`}
                            title={property.isFeatured ? 'Öne çıkarılanlardan kaldır' : 'Öne çıkar'}
                          >
                            <Star className="w-4 h-4" />
                          </Button>
                          {/* Aktif/Pasif Butonu */}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => togglePropertyStatusMutation.mutate({
                              id: property.id,
                              status: property.status === 'active' ? 'inactive' : 'active'
                            })}
                            className={`${
                              property.status === 'active' 
                                ? 'border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white' 
                                : 'border-green-500 text-green-500 hover:bg-green-500 hover:text-white'
                            }`}
                            title={property.status === 'active' ? 'Pasife al' : 'Aktife al'}
                          >
                            {property.status === 'active' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openPropertyForm(property)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deletePropertyMutation.mutate(property.id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              
              {properties.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-500">Henüz hiç ilan eklenmemiş.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Consultants Tab */}
          <TabsContent value="consultants" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{editingConsultant ? "Danışman Düzenle" : "Yeni Danışman Ekle"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleConsultantSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      placeholder="Ad Soyad"
                      value={consultantForm.name}
                      onChange={(e) => setConsultantForm({...consultantForm, name: e.target.value})}
                      required
                    />
                    <Input
                      placeholder="Ünvan"
                      value={consultantForm.title}
                      onChange={(e) => setConsultantForm({...consultantForm, title: e.target.value})}
                      required
                    />
                    <Input
                      placeholder="Telefon"
                      value={consultantForm.phone}
                      onChange={(e) => setConsultantForm({...consultantForm, phone: e.target.value})}
                      required
                    />
                    <Input
                      placeholder="E-posta"
                      type="email"
                      value={consultantForm.email}
                      onChange={(e) => setConsultantForm({...consultantForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Profil Resmi</label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleConsultantImageSelect}
                    />
                    
                    {/* Resim Önizleme */}
                    {consultantImagePreview && (
                      <div className="relative">
                        <div className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50">
                          <img 
                            src={consultantImagePreview} 
                            alt="Önizleme" 
                            className="w-16 h-16 rounded-full object-cover border-2 border-mvm-yellow"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium">Seçili dosya: {consultantImageFile?.name}</p>
                            <p className="text-xs text-gray-500">Resim yüklenmeye hazır</p>
                          </div>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={removeConsultantImagePreview}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <div className="text-center text-sm text-gray-500">veya</div>
                    <Input
                      placeholder="Profil Resmi URL"
                      value={consultantForm.imageUrl}
                      onChange={(e) => {
                        setConsultantForm({...consultantForm, imageUrl: e.target.value});
                        setConsultantImageFile(null);
                        setConsultantImagePreview(null);
                      }}
                    />
                  </div>
                  <Textarea
                    placeholder="Biyografi"
                    value={consultantForm.bio}
                    onChange={(e) => setConsultantForm({...consultantForm, bio: e.target.value})}
                    rows={3}
                  />
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sıralama Pozisyonu</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={consultantForm.position}
                      onChange={(e) => setConsultantForm({...consultantForm, position: parseInt(e.target.value) || 0})}
                      min="0"
                      className="w-32"
                    />
                    <p className="text-xs text-gray-500 mt-1">Düşük sayılar önce görünür. Aynı pozisyon varsa otomatik kaydırılır.</p>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={createConsultantMutation.isPending || updateConsultantMutation.isPending || uploadingConsultantImage}
                    >
                      {uploadingConsultantImage ? "Resim Yükleniyor..." : 
                       createConsultantMutation.isPending ? "Kaydediliyor..." :
                       editingConsultant ? "Güncelle" : "Ekle"}
                    </Button>
                    {editingConsultant && (
                      <Button type="button" variant="outline" onClick={resetConsultantForm}>
                        İptal
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Danışmanlar Listesi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {consultants.map((consultant) => (
                    <div key={consultant.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {consultant.imageUrl && (
                          <img src={consultant.imageUrl} alt={consultant.name} className="w-12 h-12 rounded-full object-cover" />
                        )}
                        <div>
                          <h3 className="font-semibold">{consultant.name}</h3>
                          <p className="text-sm text-gray-600">{consultant.title}</p>
                          <p className="text-sm text-gray-500">{consultant.phone} • {consultant.email}</p>
                          <p className="text-xs text-mvm-yellow font-medium">Pozisyon: {consultant.position}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline" onClick={() => editConsultant(consultant)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          onClick={() => deleteConsultantMutation.mutate(consultant.id)}
                          disabled={deleteConsultantMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hero Images Tab */}
          <TabsContent value="hero-images" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{editingHeroImage ? "Görsel Düzenle" : "Yeni Görsel Ekle"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleHeroImageSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Görsel Dosyası</label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleHeroImageFileChange}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-mvm-yellow file:text-black hover:file:bg-yellow-300"
                    />
                    {heroImagePreview && (
                      <div className="mt-2">
                        <img 
                          src={heroImagePreview} 
                          alt="Preview"
                          className="w-full max-w-sm h-32 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>

                  <div className="text-center text-gray-500 text-sm">veya</div>

                  <Input
                    placeholder="Görsel URL (isteğe bağlı)"
                    value={heroImageForm.imageUrl}
                    onChange={(e) => setHeroImageForm({...heroImageForm, imageUrl: e.target.value})}
                  />
                  <Input
                    placeholder="Başlık (isteğe bağlı)"
                    value={heroImageForm.title}
                    onChange={(e) => setHeroImageForm({...heroImageForm, title: e.target.value})}
                  />
                  <Input
                    placeholder="Sıra (1-10)"
                    type="number"
                    min="1"
                    max="10"
                    value={heroImageForm.order}
                    onChange={(e) => setHeroImageForm({...heroImageForm, order: parseInt(e.target.value)})}
                    required
                  />
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={createHeroImageMutation.isPending || updateHeroImageMutation.isPending || uploadingHeroImage}
                    >
                      {uploadingHeroImage ? "Görsel Yükleniyor..." : editingHeroImage ? "Güncelle" : "Ekle"}
                    </Button>
                    {editingHeroImage && (
                      <Button type="button" variant="outline" onClick={resetHeroImageForm}>
                        İptal
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ana Sayfa Görselleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {heroImages.sort((a, b) => a.order - b.order).map((image) => (
                    <div key={image.id} className="border rounded-lg overflow-hidden">
                      <img src={image.imageUrl} alt={image.title || "Hero Image"} className="w-full h-48 object-cover" />
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">Sıra: {image.order}</p>
                            {image.title && <p className="text-sm text-gray-600">{image.title}</p>}
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" onClick={() => editHeroImage(image)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive" 
                              onClick={() => deleteHeroImageMutation.mutate(image.id)}
                              disabled={deleteHeroImageMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hero Videos Tab */}
          <TabsContent value="hero-videos" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{editingHeroVideo ? "Video Düzenle" : "Yeni Video Ekle"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleHeroVideoSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Video Dosyası</label>
                    <Input
                      type="file"
                      accept="video/*"
                      onChange={handleHeroVideoFileChange}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-mvm-yellow file:text-black hover:file:bg-yellow-300"
                    />
                    {heroVideoPreview && (
                      <div className="mt-2">
                        <video 
                          src={heroVideoPreview} 
                          className="w-full max-w-sm h-40 object-cover rounded border"
                          controls
                          muted
                        />
                      </div>
                    )}
                  </div>

                  <div className="text-center text-gray-500 text-sm">veya</div>

                  <Input
                    placeholder="Video URL (isteğe bağlı)"
                    value={heroVideoForm.videoUrl}
                    onChange={(e) => setHeroVideoForm({...heroVideoForm, videoUrl: e.target.value})}
                  />
                  <Input
                    placeholder="Başlık (isteğe bağlı)"
                    value={heroVideoForm.title}
                    onChange={(e) => setHeroVideoForm({...heroVideoForm, title: e.target.value})}
                  />
                  <Input
                    placeholder="Açıklama (isteğe bağlı)"
                    value={heroVideoForm.description}
                    onChange={(e) => setHeroVideoForm({...heroVideoForm, description: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      disabled={createHeroVideoMutation.isPending || updateHeroVideoMutation.isPending || uploadingHeroVideo}
                    >
                      {uploadingHeroVideo ? "Video Yükleniyor..." : editingHeroVideo ? "Güncelle" : "Ekle"}
                    </Button>
                    {editingHeroVideo && (
                      <Button type="button" variant="outline" onClick={resetHeroVideoForm}>
                        İptal
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ana Sayfa Videoları</CardTitle>
              </CardHeader>
              <CardContent>
                {heroVideos.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Henüz video eklenmemiş.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {heroVideos.map((video) => (
                      <div key={video.id} className="border rounded-lg overflow-hidden">
                        <div className="aspect-video">
                          <video 
                            src={video.videoUrl} 
                            className="w-full h-full object-cover"
                            controls
                            muted
                          />
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              {video.title && <p className="font-semibold">{video.title}</p>}
                              {video.description && <p className="text-sm text-gray-600 mt-1">{video.description}</p>}
                              <p className="text-xs text-gray-400 mt-1">URL: {video.videoUrl}</p>
                            </div>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" onClick={() => editHeroVideo(video)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive" 
                                onClick={() => deleteHeroVideoMutation.mutate(video.id)}
                                disabled={deleteHeroVideoMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Neighborhood Prices Tab */}
          <TabsContent value="neighborhood-prices" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Mahalle Fiyat Yönetimi</h2>
              <Button 
                className="bg-mvm-yellow text-black hover:bg-yellow-500"
                onClick={() => setShowBulkImport(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Toplu İçe Aktarım
              </Button>
            </div>
            
            {/* Fiyat Ekleme Formu */}
            <Card>
              <CardHeader>
                <CardTitle>{editingPrice ? "Fiyat Güncelle" : "Yeni Fiyat Ekle"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">İlçe</label>
                    <select
                      value={priceForm.district}
                      onChange={(e) => {
                        setPriceForm({...priceForm, district: e.target.value, neighborhood: ""});
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-mvm-yellow"
                    >
                      <option value="">İlçe Seçin</option>
                      {Object.keys(districtData).map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Mahalle</label>
                    <select
                      value={priceForm.neighborhood}
                      onChange={(e) => setPriceForm({...priceForm, neighborhood: e.target.value})}
                      disabled={!priceForm.district}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-mvm-yellow disabled:bg-gray-100"
                    >
                      <option value="">Mahalle Seçin</option>
                      {priceForm.district && districtData[priceForm.district as keyof typeof districtData]?.map(neighborhood => (
                        <option key={neighborhood} value={neighborhood}>{neighborhood}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Bina Yaşı</label>
                    <select
                      value={priceForm.buildingAge}
                      onChange={(e) => setPriceForm({...priceForm, buildingAge: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-mvm-yellow"
                    >
                      <option value="">Yaş Seçin</option>
                      {buildingAges.map(age => (
                        <option key={age} value={age}>{age} yıl</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">m² Fiyatı (TL)</label>
                    <Input
                      type="number"
                      placeholder="Örn: 15000"
                      value={priceForm.pricePerSqm}
                      onChange={(e) => setPriceForm({...priceForm, pricePerSqm: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="flex gap-2 mt-4">
                  <Button 
                    onClick={handlePriceSubmit}
                    disabled={createPriceMutation.isPending || updatePriceMutation.isPending}
                    className="bg-mvm-yellow text-black hover:bg-yellow-500"
                  >
                    {editingPrice ? "Güncelle" : "Ekle"}
                  </Button>
                  {editingPrice && (
                    <Button variant="outline" onClick={handleCancelPriceEdit}>
                      İptal
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
            
            {/* Fiyat Listesi */}
            <Card>
              <CardHeader>
                <CardTitle>Mevcut Fiyatlar</CardTitle>
              </CardHeader>
              <CardContent>
                {neighborhoodPrices.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Henüz fiyat tanımlanmamış.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 px-4 py-2 text-left">İlçe</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Mahalle</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Bina Yaşı</th>
                          <th className="border border-gray-300 px-4 py-2 text-right">m² Fiyatı</th>
                          <th className="border border-gray-300 px-4 py-2 text-center">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody>
                        {neighborhoodPrices
                          .sort((a, b) => a.district.localeCompare(b.district, 'tr') || a.neighborhood.localeCompare(b.neighborhood, 'tr'))
                          .map((price) => (
                            <tr key={price.id} className="hover:bg-gray-50">
                              <td className="border border-gray-300 px-4 py-2">{price.district}</td>
                              <td className="border border-gray-300 px-4 py-2">{price.neighborhood}</td>
                              <td className="border border-gray-300 px-4 py-2">{price.buildingAge} yıl</td>
                              <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                                {price.pricePerSqm.toLocaleString('tr-TR')} TL
                              </td>
                              <td className="border border-gray-300 px-4 py-2">
                                <div className="flex justify-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditPrice(price)}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => deletePriceMutation.mutate(price.id)}
                                    disabled={deletePriceMutation.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bulk Import Dialog */}
            {showBulkImport && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Toplu Fiyat İçe Aktarım</h3>
                    <Button
                      variant="outline"
                      onClick={() => setShowBulkImport(false)}
                    >
                      ✕
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        Her satırda: İlçe,Mahalle,Bina Yaşı,Fiyat formatında veri girin:
                      </p>
                      <div className="bg-gray-100 p-3 rounded text-xs font-mono">
                        Meram,Lalebahçe,0-5,18000<br/>
                        Selçuklu,Yazır,5-10,15000<br/>
                        Karatay,Emek,10-15,12000
                      </div>
                    </div>
                    
                    <textarea
                      className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-mvm-yellow"
                      placeholder="İlçe,Mahalle,Bina Yaşı,Fiyat&#10;Meram,Lalebahçe,0-5,18000&#10;Selçuklu,Yazır,5-10,15000"
                      value={bulkImportData}
                      onChange={(e) => setBulkImportData(e.target.value)}
                    />
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={handleBulkImport}
                        className="bg-mvm-yellow text-black hover:bg-yellow-500"
                      >
                        İçe Aktar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowBulkImport(false)}
                      >
                        İptal
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Media Gallery Tab */}
          <TabsContent value="media" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Medya Galerisi Yönetimi</CardTitle>
                  <Button 
                    className="bg-mvm-yellow text-black hover:bg-yellow-500"
                    onClick={() => {
                      document.getElementById('media-upload')?.click();
                    }}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Fotoğraf Yükle
                  </Button>
                  <input
                    id="media-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const formData = new FormData();
                        formData.append('file', file);
                        
                        fetch('/api/upload', {
                          method: 'POST',
                          body: formData
                        })
                        .then(res => res.json())
                        .then(data => {
                          const description = prompt('Fotoğraf açıklaması:');
                          return fetch('/api/media-gallery', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              filename: data.url,
                              originalName: file.name,
                              description: description || ''
                            })
                          });
                        })
                        .then(() => {
                          queryClient.invalidateQueries({ queryKey: ['/api/media-gallery'] });
                          toast({ title: 'Fotoğraf başarıyla eklendi' });
                        })
                        .catch(() => {
                          toast({ title: 'Hata', description: 'Fotoğraf yüklenirken hata oluştu', variant: 'destructive' });
                        });
                      }
                    }}
                  />
                </div>
              </CardHeader>
              <CardContent>
                {mediaGallery.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Henüz fotoğraf yüklenmemiş.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {mediaGallery.map((item) => (
                      <Card key={item.id} className="overflow-hidden group">
                        <div className="relative">
                          <img 
                            src={item.filename} 
                            alt={item.description || item.originalName}
                            className="w-full h-48 object-cover"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                            <Button
                              onClick={() => {
                                if (confirm(`"${item.originalName}" fotoğrafını silmek istediğinizden emin misiniz?`)) {
                                  deleteMediaMutation.mutate(item.id);
                                }
                              }}
                              variant="destructive"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            >
                              <Trash className="w-4 h-4 mr-1" />
                              Sil
                            </Button>
                          </div>
                        </div>
                        <CardContent className="p-3">
                          <h4 className="font-medium text-sm truncate">{item.originalName}</h4>
                          {item.description && (
                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(item.uploadDate).toLocaleDateString('tr-TR')}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Submissions Tab */}
          <TabsContent value="contact-submissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>İletişim Mesajları</span>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>Toplam: {contactSubmissions.length}</span>
                    <span>•</span>
                    <span>Okunmamış: {contactSubmissions.filter(sub => !sub.isRead).length}</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {contactSubmissions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Henüz mesaj gelmemiş.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contactSubmissions.map((submission) => (
                      <Card key={submission.id} className={`border-l-4 ${
                        submission.isRead ? 'border-l-gray-300 bg-gray-50' : 'border-l-mvm-yellow bg-yellow-50'
                      }`}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold text-lg">{submission.name}</h3>
                                {!submission.isRead && (
                                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                    Yeni
                                  </span>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                                <div>
                                  <span className="font-medium">E-posta:</span> {submission.email}
                                </div>
                                {submission.phone && (
                                  <div>
                                    <span className="font-medium">Telefon:</span> {submission.phone}
                                  </div>
                                )}
                                {submission.subject && (
                                  <div className="md:col-span-2">
                                    <span className="font-medium">Konu:</span> {submission.subject}
                                  </div>
                                )}
                                <div className="md:col-span-2">
                                  <span className="font-medium">Tarih:</span> {new Date(submission.createdAt).toLocaleString('tr-TR')}
                                </div>
                              </div>
                              
                              <div className="bg-white rounded p-3 border">
                                <span className="font-medium text-sm text-gray-700 block mb-1">Mesaj:</span>
                                <p className="text-gray-800 whitespace-pre-wrap">{submission.message}</p>
                              </div>
                            </div>
                            
                            <div className="flex space-x-2 ml-4">
                              {!submission.isRead && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => markAsReadMutation.mutate(submission.id)}
                                  disabled={markAsReadMutation.isPending}
                                  className="text-green-600 border-green-600 hover:bg-green-50"
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Okundu İşaretle
                                </Button>
                              )}
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => deleteContactSubmissionMutation.mutate(submission.id)}
                                disabled={deleteContactSubmissionMutation.isPending}
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Property Form Modal */}
      {showPropertyForm && (
        <PropertyForm 
          property={editingProperty as any} 
          onClose={closePropertyForm}
        />
      )}

      {/* Tab Authentication Modal */}
      <Dialog open={tabAuthRequired} onOpenChange={setTabAuthRequired}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-mvm-yellow" />
              Sekme Doğrulaması
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Bu sekmeye erişmek için şifre gereklidir.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Şifre</label>
                <div className="relative">
                  <Input
                    type={showTabPassword ? "text" : "password"}
                    placeholder="Şifrenizi girin"
                    value={tabPassword}
                    onChange={(e) => setTabPassword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && verifyTabPassword()}
                    className="mt-1 pr-10 text-black dark:text-white"
                    style={{ color: '#000000' }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTabPassword(!showTabPassword)}
                    className="absolute right-1 top-1 h-8 w-8 p-0"
                  >
                    {showTabPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={verifyTabPassword}
                  disabled={!tabPassword}
                  className="flex-1 bg-mvm-yellow text-black hover:bg-yellow-500"
                >
                  Doğrula
                </Button>
                <Button 
                  onClick={() => {
                    setTabAuthRequired(false);
                    setTabPassword("");
                    setShowTabPassword(false);
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  İptal
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}