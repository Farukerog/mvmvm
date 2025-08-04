import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const contactFormSchema = z.object({
  name: z.string().min(2, "Ad en az 2 karakter olmalıdır"),
  phone: z.string().min(10, "Telefon numarası gereklidir"),
  email: z.string().email("Geçerli bir e-posta adresi giriniz").optional(),
  location: z.string().min(2, "Konum bilgisi gereklidir"),
  propertyType: z.string().min(1, "Emlak tipi seçiniz"),
  listingType: z.string().min(1, "İlan türü seçiniz"),
  budget: z.string().min(1, "Bütçe bilgisi gereklidir"),
  notes: z.string().min(1, "Lütfen detay bilgisi giriniz"),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      location: "",
      propertyType: "",
      listingType: "",
      budget: "",
      notes: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      // Server schema'ya uygun formata dönüştür
      const submissionData = {
        name: data.name,
        email: data.email || `${data.phone}@telefon.com`, // Email yoksa dummy email
        phone: data.phone,
        subject: `${data.propertyType} - ${data.listingType} - ${data.location}`,
        message: `Konum: ${data.location}\nEmlak Tipi: ${data.propertyType}\nİlan Türü: ${data.listingType}\nBütçe: ${data.budget}\n\nEk Notlar: ${data.notes}`,
      };
      
      const response = await apiRequest(
        "POST",
        "/api/contact-submissions",
        submissionData,
      );
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      form.reset();
      toast({
        title: "Talebiniz Gönderildi",
        description: "En kısa sürede size dönüş yapacağız.",
      });
    },
    onError: (error: any) => {
      // Özel hata mesajlarını kontrol et
      if (error.message && error.message.includes("429")) {
        toast({
          title: "Günlük Limit Aşıldı",
          description: "Günde en fazla 2 başvuru yapabilirsiniz. Lütfen yarın tekrar deneyin.",
          variant: "destructive",
        });
      } else if (error.message && error.message.includes("Günde en fazla")) {
        toast({
          title: "Günlük Limit Aşıldı", 
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Hata",
          description: "Talep gönderilirken bir hata oluştu. Lütfen tekrar deneyin.",
          variant: "destructive",
        });
      }
      console.error("Contact form error:", error);
    },
  });

  const onSubmit = (data: ContactFormData) => {
    contactMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#1F1F1F]">
        <Header />
        <div className="pt-24 flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full text-center">
            <div className="bg-[#F5F5F5] rounded-3xl p-10 shadow-xl">
              <div className="w-16 h-16 bg-[#FFD60A] rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-black" />
              </div>
              <h2 className="text-3xl font-bold text-[#1F1F1F] mb-2">
                Talebiniz Alındı!
              </h2>
              <p className="text-gray-600 mb-6">
                Talebiniz için teşekkür ederiz. En kısa sürede size dönüş
                yapacağız.
              </p>
              <Button
                onClick={() => setIsSubmitted(false)}
                className="w-full bg-[#FFD60A] hover:bg-[#e6c500] text-black font-semibold rounded-xl py-3 transition"
              >
                Yeni Talep Gönder
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1F1F1F] text-white">
      <Header />

      {/* Hero */}
      <section className="pt-32 pb-8 text-center relative">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 bg-center bg-cover" />
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-4 text-gray-300 leading-relaxed">
            Aradığınız emlak talebinizi gönderin, danışmanlarımız sizinle iletişime geçsin
          </h1>
        </div>
      </section>

      {/* Content */}
      <section id="contact-section" className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Form */}
        <div className="bg-[#F5F5F5] text-black rounded-3xl p-10 shadow-2xl">
          {/* Form Başlığı */}
          <div className="flex items-center mb-8">
            <div className="bg-mvm-yellow p-3 rounded-lg mr-4">
              <MessageCircle className="w-7 h-7 text-black" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Talep Formu</h2>
              <p className="text-gray-600">Bilgilerinizi doldurun ve talebinizi gönderin</p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Ad Soyad</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ad Soyad" className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Telefon</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          {...field}
                          placeholder="0532 123 45 67"
                          className="h-12"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">E-posta (İsteğe Bağlı)</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        {...field}
                        placeholder="ornek@email.com"
                        className="h-12"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Konum</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="İstanbul, Kadıköy, Fenerbahçe" className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Emlak Tipi</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12">
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="apartment">Daire</SelectItem>
                          <SelectItem value="house">Ev</SelectItem>
                          <SelectItem value="office">Ofis</SelectItem>
                          <SelectItem value="commercial">Ticari</SelectItem>
                          <SelectItem value="land">Arsa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="listingType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">İlan Türü</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12">
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sale">Satılık</SelectItem>
                          <SelectItem value="rent">Kiralık</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold">Bütçe</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="1.000.000" className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Ek Notlar</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="min-h-[120px] resize-none"
                        placeholder="Özel istekleriniz, tercihleriniz..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-14 bg-[#FFD60A] hover:bg-[#e6c500] text-black font-bold text-lg rounded-lg transition-all duration-200 hover:shadow-lg flex items-center justify-center space-x-2"
                disabled={contactMutation.isPending}
              >
                <MessageCircle className="w-5 h-5" />
                <span>
                  {contactMutation.isPending ? "Gönderiliyor..." : "Talep Gönder"}
                </span>
              </Button>
            </form>
          </Form>
        </div>

        {/* Info */}
        <div className="space-y-8">
          {[
            {
              icon: MapPin,
              title: "Adres",
              text: "Konya / Türkiye\nDetaylı adres bilgisi için arayınız",
            },
            {
              icon: Phone,
              title: "Telefon",
              text: "   444 68 63\n7/24 müşteri hizmetleri",
            },
            {
              icon: Mail,
              title: "E-posta",
              text: "info@mvmgayrimenkul.com\ndestek@mvmgayrimenkul.com",
            },
            {
              icon: Clock,
              title: "Çalışma Saatleri",
              text: "Pazartesi - Cuma: 09:00 - 18:00\nCumartesi: 09:00 - 16:00\nPazar: Kapalı",
            },
          ].map(({ icon: Icon, title, text }, idx) => (
            <div key={idx} className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-full bg-[#FFD60A] flex items-center justify-center">
                <Icon className="w-6 h-6 text-black" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  {title}
                </h3>
                <p className="text-gray-300 whitespace-pre-line">{text}</p>
              </div>
            </div>
          ))}

          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-4">Neden MVM Gayrimenkul?</h2>
            <ul className="space-y-2 list-disc list-inside text-gray-300">
              <li>15+ yıl sektör deneyimi</li>
              <li>Güvenilir ve profesyonel hizmet</li>
              <li>Konya'da geniş portföy</li>
              <li>Ücretsiz danışmanlık</li>
            </ul>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}