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
import { Trash2, Edit, Plus, Upload, X, Lock, Eye, EyeOff, Home, Bath, Square, MessageSquare, Check, Trash, Search, Star, Smartphone } from "lucide-react";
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

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Admin login state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({
    username: "",
    password: ""
  });
  
  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  
  // SMS Authentication state
  const [smsAuthRequired, setSmsAuthRequired] = useState(false);
  const [smsCodeSent, setSmsCodeSent] = useState(false);
  const [smsCode, setSmsCode] = useState("");
  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState("");
  const [smsVerified, setSmsVerified] = useState(false);
  const [currentTab, setCurrentTab] = useState("properties");
  
  // İzin verilen telefon numaraları
  const ALLOWED_PHONES = ['+905332008273', '+905370487474'];
  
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

  // Check if already logged in
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken === 'mvmadmin2024') {
      setIsLoggedIn(true);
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
    if (loginForm.username === "mvmgayrimenkul" && loginForm.password === "mvmmvm123") {
      localStorage.setItem('adminToken', 'mvmadmin2024');
      setIsLoggedIn(true);
      toast({ title: "Giriş başarılı", description: "Admin paneline hoş geldiniz" });
    } else {
      toast({ 
        title: "Giriş başarısız", 
        description: "Kullanıcı adı veya şifre hatalı", 
        variant: "destructive" 
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setLoginForm({ username: "", password: "" });
    toast({ title: "Çıkış yapıldı" });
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

  // SMS Authentication Functions
  const sendSMSCode = async () => {
    try {
      const response = await fetch('/api/admin/send-sms-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: selectedPhoneNumber,
          userId: 'admin-user'
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSmsCodeSent(true);
        toast({ title: "SMS Kodu Gönderildi", description: result.message });
      } else {
        toast({ title: "Hata", description: result.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Hata", description: "SMS gönderilirken hata oluştu", variant: "destructive" });
    }
  };

  const verifySMSCode = async () => {
    try {
      const response = await fetch('/api/admin/verify-sms-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: smsCode,
          userId: 'admin-user'
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSmsVerified(true);
        setSmsAuthRequired(false);
        toast({ title: "Doğrulama Başarılı", description: "Tüm sekmelere erişim sağlandı" });
      } else {
        toast({ title: "Hata", description: result.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Hata", description: "Doğrulama sırasında hata oluştu", variant: "destructive" });
    }
  };

  const handleTabChange = (value: string) => {
    if (value !== "properties" && !smsVerified) {
      setSmsAuthRequired(true);
      setCurrentTab(value);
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
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Kullanıcı Adı</label>
                <Input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  placeholder="Kullanıcı adınızı girin"
                  required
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
                />
              </div>
              <Button type="submit" className="w-full bg-mvm-yellow text-black hover:bg-yellow-500">
                Giriş Yap
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Paneli</h1>
            <p className="text-gray-600">MVM Gayrimenkul yönetim paneli</p>
          </div>
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="text-red-600 border-red-600 hover:bg-red-50"
          >
            Çıkış Yap
          </Button>
        </div>

        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="properties">İlanlar</TabsTrigger>
            <TabsTrigger value="consultants" disabled={!smsVerified}>
              Danışmanlar {!smsVerified && "🔒"}
            </TabsTrigger>
            <TabsTrigger value="hero-images" disabled={!smsVerified}>
              Ana Sayfa Görselleri {!smsVerified && "🔒"}
            </TabsTrigger>
            <TabsTrigger value="hero-videos" disabled={!smsVerified}>
              Ana Sayfa Videoları {!smsVerified && "🔒"}
            </TabsTrigger>
            <TabsTrigger value="media" disabled={!smsVerified}>
              Medya Galerisi {!smsVerified && "🔒"}
            </TabsTrigger>
            <TabsTrigger value="contact-submissions" disabled={!smsVerified}>
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Mesajlar {!smsVerified && "🔒"}</span>
                {contactSubmissions.filter(sub => !sub.isRead).length > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                    {contactSubmissions.filter(sub => !sub.isRead).length}
                  </span>
                )}
              </div>
            </TabsTrigger>
          </TabsList>

          {/* Properties Tab */}
          <TabsContent value="properties" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">İlan Yönetimi</h2>
              <Button 
                onClick={() => openPropertyForm()}
                className="bg-mvm-yellow text-black hover:bg-yellow-500"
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
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4 flex-1">
                          {property.imageUrl && (
                            <img 
                              src={property.imageUrl} 
                              alt={property.title}
                              className="w-24 h-24 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{property.title}</h3>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                property.status === 'active' ? 'bg-green-100 text-green-800' :
                                property.status === 'sold' ? 'bg-red-100 text-red-800' :
                                property.status === 'rented' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {getStatusText(property.status)}
                              </span>
                            </div>
                            
                            <p className="text-gray-600 mb-2 line-clamp-2">{property.description}</p>
                            
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-2">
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
                              <span>{property.location}</span>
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
                        
                        <div className="flex gap-2">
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {/* Media items will be loaded here */}
                </div>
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

      {/* SMS Authentication Modal */}
      <Dialog open={smsAuthRequired} onOpenChange={setSmsAuthRequired}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-mvm-yellow" />
              İki Aşamalı Doğrulama
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Bu sekmeye erişmek için SMS doğrulaması gereklidir.
            </p>
            
            {!smsCodeSent ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Telefon Numarası Seçin</label>
                  <select 
                    value={selectedPhoneNumber}
                    onChange={(e) => setSelectedPhoneNumber(e.target.value)}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-mvm-yellow"
                  >
                    <option value="">Telefon numarası seçin...</option>
                    {ALLOWED_PHONES.map(phone => (
                      <option key={phone} value={phone}>
                        {phone.replace('+90', '0')}
                      </option>
                    ))}
                  </select>
                </div>
                
                <Button 
                  onClick={sendSMSCode}
                  disabled={!selectedPhoneNumber}
                  className="w-full bg-mvm-yellow text-black hover:bg-yellow-500"
                >
                  SMS Kodu Gönder
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Doğrulama Kodu</label>
                  <Input
                    type="text"
                    placeholder="6 haneli kodu girin"
                    value={smsCode}
                    onChange={(e) => setSmsCode(e.target.value)}
                    maxLength={6}
                    className="mt-1 text-center text-2xl tracking-widest"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={verifySMSCode}
                    disabled={smsCode.length !== 6}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    Doğrula
                  </Button>
                  <Button 
                    onClick={() => {
                      setSmsCodeSent(false);
                      setSmsCode("");
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Geri
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}