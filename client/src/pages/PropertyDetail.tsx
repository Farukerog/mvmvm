import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Ruler, Building, Phone, Mail, MessageCircle, Calendar, Eye, Heart, Camera } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import Header from "@/components/Header";
import type { Property, Consultant } from "@shared/schema";

export default function PropertyDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ["/api/properties", id],
  });

  const { data: consultant } = useQuery<Consultant>({
    queryKey: ["/api/consultants", property?.consultantId],
    enabled: !!property?.consultantId,
  });

  if (isLoading) {
    return (
      <div 
        className="min-h-screen"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundColor: "#1a1a1a"
        }}
      >
        <Header />
        <div className="pt-20 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-96 bg-gray-300 rounded-lg mb-6"></div>
              <div className="h-8 bg-gray-300 rounded mb-4"></div>
              <div className="h-4 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 bg-gray-300 rounded mb-2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div 
        className="min-h-screen"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundColor: "#1a1a1a"
        }}
      >
        <Header />
        <div className="pt-20 p-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-white mb-4">İlan bulunamadı</h1>
            <Button onClick={() => setLocation("/properties")} className="bg-mvm-yellow text-black hover:bg-yellow-400">
              <ArrowLeft className="w-4 h-4 mr-2" />
              İlanlara Dön
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const images = property.images || [];
  const currentImage = images[selectedImageIndex];

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundColor: "#1a1a1a"
      }}
    >
      <Header />
      
      <main className="pt-20 pb-12">
        <div className="max-w-6xl mx-auto px-4">
          {/* Geri Dön Butonu */}
          <div className="mb-6">
            <Button 
              onClick={() => setLocation("/properties")} 
              variant="outline"
              className="border-mvm-yellow text-mvm-yellow hover:bg-mvm-yellow hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              İlanlara Dön
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sol Taraf - Fotoğraflar ve Detaylar */}
            <div className="lg:col-span-2 space-y-6">
              {/* Ana Fotoğraf */}
              <div className="relative">
                <div 
                  className="w-full h-96 bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                  onClick={() => setShowImageModal(true)}
                >
                  {currentImage ? (
                    <img 
                      src={currentImage} 
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Camera className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* Fotoğraf Sayısı */}
                {images.length > 0 && (
                  <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                    <Camera className="w-4 h-4 inline mr-1" />
                    {images.length}
                  </div>
                )}
              </div>

              {/* Küçük Fotoğraflar */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((image, index) => (
                    <div
                      key={index}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                        selectedImageIndex === index ? 'border-mvm-yellow' : 'border-transparent'
                      }`}
                      onClick={() => setSelectedImageIndex(index)}
                    >
                      <img 
                        src={image} 
                        alt={`${property.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* İlan Detayları */}
              <Card className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-2">{property.title}</h1>
                      <div className="flex items-center text-gray-600 mb-4">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{property.location}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-mvm-yellow">
                        {property.price.toLocaleString('tr-TR')} ₺
                      </div>
                      <Badge variant="secondary" className="mt-1">
                        {property.propertyType}
                      </Badge>
                    </div>
                  </div>

                  {/* Özellikler */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {property.netArea && (
                      <div className="flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{property.netArea} m²</span>
                      </div>
                    )}
                    {property.rooms && (
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{property.rooms} oda</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">245 görüntüleme</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">12 beğeni</span>
                    </div>
                  </div>

                  {/* Açıklama */}
                  {property.description && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Açıklama</h3>
                      <p className="text-gray-700 leading-relaxed">
                        {property.description}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sağ Taraf - Danışman Bilgileri */}
            <div className="space-y-6">
              {consultant && (
                <Card className="bg-white sticky top-24">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Danışman Bilgileri</h3>
                    
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100">
                        {consultant.imageUrl ? (
                          <img 
                            src={consultant.imageUrl} 
                            alt={consultant.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-mvm-yellow">
                            <span className="text-black font-semibold text-lg">
                              {consultant.name.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{consultant.name}</h4>
                        <p className="text-sm text-gray-600">{consultant.title}</p>
                      </div>
                    </div>

                    {consultant.bio && (
                      <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                        {consultant.bio}
                      </p>
                    )}

                    <div className="space-y-3">
                      {consultant.phone && (
                        <a 
                          href={`tel:${consultant.phone}`}
                          className="flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
                        >
                          <Phone className="w-5 h-5 text-green-600" />
                          <span className="text-green-700 font-medium">Ara</span>
                        </a>
                      )}

                      {consultant.email && (
                        <a 
                          href={`mailto:${consultant.email}`}
                          className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          <Mail className="w-5 h-5 text-blue-600" />
                          <span className="text-blue-700 font-medium">E-posta Gönder</span>
                        </a>
                      )}

                      {consultant.phone && (
                        <a 
                          href={`https://wa.me/90${consultant.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
                        >
                          <MessageCircle className="w-5 h-5 text-green-600" />
                          <span className="text-green-700 font-medium">WhatsApp</span>
                        </a>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        <span>İlan Tarihi: {property.createdAt ? new Date(property.createdAt).toLocaleDateString('tr-TR') : 'Belirtilmemiş'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Fotoğraf Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl w-full h-[80vh] p-0">
          <div className="relative w-full h-full">
            {currentImage ? (
              <img 
                src={currentImage} 
                alt={property.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <Camera className="w-16 h-16 text-gray-400" />
              </div>
            )}
            
            {/* Navigation */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImageIndex(prev => prev > 0 ? prev - 1 : images.length - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setSelectedImageIndex(prev => prev < images.length - 1 ? prev + 1 : 0)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-6 h-6 rotate-180" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}