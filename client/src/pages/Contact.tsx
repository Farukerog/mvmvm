import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    location: "",
    propertyType: "",
    listingType: "",
    budget: "",
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // Form gönderme işlemi burada yapılacak
  };

  return (
    <div className="min-h-screen bg-[#1F1F1F]">
      <Header />
      
      <div className="pt-24 pb-12 px-4">
        {/* Başlık */}
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-300 mb-3 max-w-4xl mx-auto leading-relaxed">
            Aradığınız emlak talebinizi gönderin, emlakçılar sizinle iletişime geçsin
          </h1>
        </div>

        {/* Ana Form Kartı */}
        <div className="max-w-4xl mx-auto">
          <Card className="bg-white shadow-xl border-0">
            <CardContent className="p-6 md:p-8">
              {/* Form Başlığı */}
              <div className="flex items-center mb-6">
                <div className="bg-mvm-yellow p-2 rounded-lg mr-3">
                  <MessageCircle className="w-6 h-6 text-black" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Talep Formu</h2>
                  <p className="text-gray-600 text-sm">Bilgilerinizi doldurun ve talebinizi gönderin</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Ad Soyad ve Telefon */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                      Ad Soyad
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Ad Soyad"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700 placeholder-gray-400"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 mb-2 block">
                      Telefon
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="0532 123 45 67"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700 placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* Konum */}
                <div>
                  <Label htmlFor="location" className="text-sm font-semibold text-gray-700 mb-2 block">
                    Konum
                  </Label>
                  <Input
                    id="location"
                    type="text"
                    placeholder="İstanbul, Kadıköy, Fenerbahçe"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700 placeholder-gray-400"
                  />
                </div>

                {/* Emlak Tipi, İlan Türü ve Bütçe */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Emlak Tipi
                    </Label>
                    <Select value={formData.propertyType} onValueChange={(value) => setFormData({...formData, propertyType: value})}>
                      <SelectTrigger className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700">
                        <SelectValue placeholder="Seçin" className="text-gray-400" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="apartment">Daire</SelectItem>
                        <SelectItem value="house">Ev</SelectItem>
                        <SelectItem value="office">Ofis</SelectItem>
                        <SelectItem value="commercial">Ticari</SelectItem>
                        <SelectItem value="land">Arsa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                      İlan Türü
                    </Label>
                    <Select value={formData.listingType} onValueChange={(value) => setFormData({...formData, listingType: value})}>
                      <SelectTrigger className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700">
                        <SelectValue placeholder="Seçin" className="text-gray-400" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sale">Satılık</SelectItem>
                        <SelectItem value="rent">Kiralık</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="budget" className="text-sm font-semibold text-gray-700 mb-2 block">
                      Bütçe
                    </Label>
                    <Input
                      id="budget"
                      type="text"
                      placeholder="1.000.000"
                      value={formData.budget}
                      onChange={(e) => setFormData({...formData, budget: e.target.value})}
                      className="h-12 border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow text-gray-700 placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* Ek Notlar */}
                <div>
                  <Label htmlFor="notes" className="text-sm font-semibold text-gray-700 mb-2 block">
                    Ek Notlar
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="Özel istekleriniz, tercihleriniz..."
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    rows={6}
                    className="border-gray-300 focus:border-mvm-yellow focus:ring-mvm-yellow resize-none text-gray-700 placeholder-gray-400"
                  />
                </div>

                {/* Gönder Butonu */}
                <div className="pt-4">
                  <Button 
                    type="submit"
                    className="w-full h-14 bg-mvm-yellow text-black hover:bg-yellow-400 font-bold text-lg rounded-lg transition-all duration-200 hover:shadow-lg flex items-center justify-center space-x-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Talep Gönder</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}