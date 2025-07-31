import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Plus, Edit, Trash2, X } from "lucide-react";
import { Property, Consultant } from "@shared/schema";
import PropertyForm from "./PropertyForm";
import ConsultantForm from "./ConsultantForm";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState("properties");
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editingConsultant, setEditingConsultant] = useState<Consultant | null>(null);
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [showConsultantForm, setShowConsultantForm] = useState(false);
  const [heroImageForm, setHeroImageForm] = useState({
    imageUrl: "",
    title: "",
    order: 1
  });
  const [editingHeroImage, setEditingHeroImage] = useState<string | null>(null);
  const [heroVideoForm, setHeroVideoForm] = useState({
    videoUrl: "",
    title: "",
    description: ""
  });
  const [editingHeroVideo, setEditingHeroVideo] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  const { data: heroImages = [] } = useQuery<any[]>({
    queryKey: ["/api/hero-images"],
  });

  const { data: heroVideos = [] } = useQuery<any[]>({
    queryKey: ["/api/hero-videos"],
  });

  const deletePropertyMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/properties/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Başarılı",
        description: "İlan başarıyla silindi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "İlan silinirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const deleteConsultantMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/consultants/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/consultants"] });
      toast({
        title: "Başarılı",
        description: "Danışman başarıyla silindi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Danışman silinirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const deleteHeroImageMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/hero-images/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      toast({
        title: "Başarılı",
        description: "Ana sayfa görseli başarıyla silindi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa görseli silinirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const createHeroImageMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/hero-images", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      setHeroImageForm({ imageUrl: "", title: "", order: 1 });
      setEditingHeroImage(null);
      toast({
        title: "Başarılı",
        description: "Ana sayfa görseli başarıyla eklendi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa görseli eklenirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const updateHeroImageMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/hero-images/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-images"] });
      setHeroImageForm({ imageUrl: "", title: "", order: 1 });
      setEditingHeroImage(null);
      toast({
        title: "Başarılı",
        description: "Ana sayfa görseli başarıyla güncellendi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa görseli güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const handleEditHeroImage = (image: any) => {
    setHeroImageForm({
      imageUrl: image.imageUrl,
      title: image.title || "",
      order: image.order
    });
    setEditingHeroImage(image.id);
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

  const deleteHeroVideoMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/hero-videos/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      toast({
        title: "Başarılı",
        description: "Ana sayfa videosu başarıyla silindi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa videosu silinirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const createHeroVideoMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/hero-videos", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      setHeroVideoForm({ videoUrl: "", title: "", description: "" });
      setEditingHeroVideo(null);
      toast({
        title: "Başarılı",
        description: "Ana sayfa videosu başarıyla eklendi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa videosu eklenirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const updateHeroVideoMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/hero-videos/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hero-videos"] });
      setHeroVideoForm({ videoUrl: "", title: "", description: "" });
      setEditingHeroVideo(null);
      toast({
        title: "Başarılı",
        description: "Ana sayfa videosu başarıyla güncellendi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "Ana sayfa videosu güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const handleEditHeroVideo = (video: any) => {
    setHeroVideoForm({
      videoUrl: video.videoUrl,
      title: video.title || "",
      description: video.description || ""
    });
    setEditingHeroVideo(video.id);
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 z-50 admin-panel">
      <div className="max-w-6xl mx-auto p-8 h-full overflow-y-auto">
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="mvm-yellow-text text-2xl font-bold">
              MVM Admin Panel
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:text-mvm-yellow"
            >
              <X className="h-6 w-6" />
            </Button>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4 bg-gray-800">
                <TabsTrigger value="properties" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  İlan Yönetimi
                </TabsTrigger>
                <TabsTrigger value="consultants" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  Danışman Yönetimi
                </TabsTrigger>
                <TabsTrigger value="hero-images" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  Ana Sayfa Görselleri
                </TabsTrigger>
                <TabsTrigger value="hero-videos" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  Ana Sayfa Videoları
                </TabsTrigger>
              </TabsList>

              <TabsContent value="properties" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-white text-xl font-semibold">İlanlar</h3>
                  <Button
                    onClick={() => {
                      setEditingProperty(null);
                      setShowPropertyForm(true);
                    }}
                    className="mvm-yellow hover:bg-yellow-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni İlan Ekle
                  </Button>
                </div>

                <div className="grid gap-4">
                  {properties.map((property) => (
                    <Card key={property.id} className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {property.imageUrl && (
                              <img
                                src={property.imageUrl}
                                alt={property.title}
                                className="w-16 h-16 object-cover rounded"
                              />
                            )}
                            <div>
                              <h4 className="text-white font-semibold">{property.title}</h4>
                              <p className="text-gray-400 text-sm">{property.location}</p>
                              <p className="mvm-yellow-text font-bold">
                                ₺ {property.price.toLocaleString('tr-TR')}
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingProperty(property);
                                setShowPropertyForm(true);
                              }}
                              className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deletePropertyMutation.mutate(property.id)}
                              className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="consultants" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-white text-xl font-semibold">Danışmanlar</h3>
                  <Button
                    onClick={() => {
                      setEditingConsultant(null);
                      setShowConsultantForm(true);
                    }}
                    className="mvm-yellow hover:bg-yellow-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Danışman Ekle
                  </Button>
                </div>

                <div className="grid gap-4">
                  {consultants.map((consultant) => (
                    <Card key={consultant.id} className="bg-gray-800 border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {consultant.imageUrl && (
                              <img
                                src={consultant.imageUrl}
                                alt={`${consultant.firstName} ${consultant.lastName}`}
                                className="w-16 h-16 object-cover rounded-full"
                              />
                            )}
                            <div>
                              <h4 className="text-white font-semibold">
                                {consultant.firstName} {consultant.lastName}
                              </h4>
                              <p className="text-gray-400 text-sm">{consultant.position}</p>
                              <p className="text-gray-400 text-sm">{consultant.email}</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingConsultant(consultant);
                                setShowConsultantForm(true);
                              }}
                              className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteConsultantMutation.mutate(consultant.id)}
                              className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="hero-images" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-white text-xl font-semibold">Ana Sayfa Görselleri</h3>
                  <Button
                    onClick={() => {
                      setHeroImageForm({ imageUrl: "", title: "", order: 1 });
                      setEditingHeroImage(null);
                    }}
                    className="mvm-yellow hover:bg-yellow-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Görsel Ekle
                  </Button>
                </div>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {editingHeroImage ? "Görsel Düzenle" : "Yeni Görsel"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleHeroImageSubmit} className="space-y-4">
                      <Input
                        placeholder="Görsel URL"
                        value={heroImageForm.imageUrl}
                        onChange={(e) => setHeroImageForm({...heroImageForm, imageUrl: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        required
                      />
                      <Input
                        placeholder="Başlık (isteğe bağlı)"
                        value={heroImageForm.title}
                        onChange={(e) => setHeroImageForm({...heroImageForm, title: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                      <Input
                        placeholder="Sıra (1-10)"
                        type="number"
                        min="1"
                        max="10"
                        value={heroImageForm.order}
                        onChange={(e) => setHeroImageForm({...heroImageForm, order: parseInt(e.target.value)})}
                        className="bg-gray-700 border-gray-600 text-white"
                        required
                      />
                      <div className="flex gap-2">
                        <Button 
                          type="submit" 
                          disabled={createHeroImageMutation.isPending || updateHeroImageMutation.isPending}
                          className="mvm-yellow hover:bg-yellow-300"
                        >
                          {editingHeroImage ? "Güncelle" : "Ekle"}
                        </Button>
                        {editingHeroImage && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setHeroImageForm({ imageUrl: "", title: "", order: 1 });
                              setEditingHeroImage(null);
                            }}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                          >
                            İptal
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  <h4 className="text-white text-lg font-semibold">Mevcut Görseller</h4>
                  {heroImages.length === 0 ? (
                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-8 text-center">
                        <p className="text-gray-400">Henüz ana sayfa görseli eklenmemiş.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {heroImages.sort((a, b) => a.order - b.order).map((image) => (
                        <Card key={image.id} className="bg-gray-800 border-gray-700">
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              <div className="aspect-video rounded overflow-hidden">
                                <img 
                                  src={image.imageUrl} 
                                  alt={image.title || "Ana sayfa görseli"} 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-mvm-yellow font-semibold">Sıra: {image.order}</span>
                                </div>
                                {image.title && (
                                  <p className="text-gray-300 text-sm">{image.title}</p>
                                )}
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditHeroImage(image)}
                                  className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => deleteHeroImageMutation.mutate(image.id)}
                                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="hero-videos" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-white text-xl font-semibold">Ana Sayfa Videoları</h3>
                  <Button
                    onClick={() => {
                      setHeroVideoForm({ videoUrl: "", title: "", description: "" });
                      setEditingHeroVideo(null);
                    }}
                    className="mvm-yellow hover:bg-yellow-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Video Ekle
                  </Button>
                </div>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      {editingHeroVideo ? "Video Düzenle" : "Yeni Video"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleHeroVideoSubmit} className="space-y-4">
                      <Input
                        placeholder="Video URL"
                        value={heroVideoForm.videoUrl}
                        onChange={(e) => setHeroVideoForm({...heroVideoForm, videoUrl: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        required
                      />
                      <Input
                        placeholder="Başlık (isteğe bağlı)"
                        value={heroVideoForm.title}
                        onChange={(e) => setHeroVideoForm({...heroVideoForm, title: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                      <Input
                        placeholder="Açıklama (isteğe bağlı)"
                        value={heroVideoForm.description}
                        onChange={(e) => setHeroVideoForm({...heroVideoForm, description: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                      <div className="flex gap-2">
                        <Button 
                          type="submit" 
                          disabled={createHeroVideoMutation.isPending || updateHeroVideoMutation.isPending}
                          className="mvm-yellow hover:bg-yellow-300"
                        >
                          {editingHeroVideo ? "Güncelle" : "Ekle"}
                        </Button>
                        {editingHeroVideo && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setHeroVideoForm({ videoUrl: "", title: "", description: "" });
                              setEditingHeroVideo(null);
                            }}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                          >
                            İptal
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <div className="grid gap-4">
                  <h4 className="text-white text-lg font-semibold">Mevcut Videolar</h4>
                  {heroVideos.length === 0 ? (
                    <Card className="bg-gray-800 border-gray-700">
                      <CardContent className="p-8 text-center">
                        <p className="text-gray-400">Henüz ana sayfa videosu eklenmemiş.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {heroVideos.map((video) => (
                        <Card key={video.id} className="bg-gray-800 border-gray-700">
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              <div className="aspect-video rounded overflow-hidden">
                                <video 
                                  src={video.videoUrl} 
                                  className="w-full h-full object-cover"
                                  controls
                                  muted
                                />
                              </div>
                              <div>
                                {video.title && (
                                  <h5 className="text-mvm-yellow font-semibold mb-1">{video.title}</h5>
                                )}
                                {video.description && (
                                  <p className="text-gray-300 text-sm">{video.description}</p>
                                )}
                                <p className="text-gray-400 text-xs mt-1">Video URL: {video.videoUrl}</p>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditHeroVideo(video)}
                                  className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => deleteHeroVideoMutation.mutate(video.id)}
                                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {showPropertyForm && (
        <PropertyForm
          property={editingProperty}
          onClose={() => {
            setShowPropertyForm(false);
            setEditingProperty(null);
          }}
        />
      )}

      {showConsultantForm && (
        <ConsultantForm
          consultant={editingConsultant}
          onClose={() => {
            setShowConsultantForm(false);
            setEditingConsultant(null);
          }}
        />
      )}
    </div>
  );
}
