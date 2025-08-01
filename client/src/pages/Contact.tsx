import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  email: z.string().email("Geçerli bir email adresi giriniz"),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(10, "Mesaj en az 10 karakter olmalıdır"),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const response = await apiRequest(
        "POST",
        "/api/contact-submissions",
        data,
      );
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      form.reset();
      toast({
        title: "Mesajınız Gönderildi",
        description: "En kısa sürede size dönüş yapacağız.",
      });
    },
    onError: () => {
      toast({
        title: "Hata",
        description:
          "Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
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
                Mesajınız Alındı!
              </h2>
              <p className="text-gray-600 mb-6">
                Mesajınız için teşekkür ederiz. En kısa sürede size dönüş
                yapacağız.
              </p>
              <Button
                onClick={() => setIsSubmitted(false)}
                className="w-full bg-[#FFD60A] hover:bg-[#e6c500] text-black font-semibold rounded-xl py-3 transition"
              >
                Yeni Mesaj Gönder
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
      <section className="pt-32 pb-20 text-center relative">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 bg-center bg-cover" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-5xl font-extrabold mb-4">Bize Ulaşın</h1>
          <p className="text-lg text-gray-300">
            Tüm gayrimenkul ihtiyaçlarınız için bizimle iletişime geçin.
          </p>
        </div>
      </section>

      {/* Content */}
      <section id="contact-section" className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Form */}
        <div className="bg-[#F5F5F5] text-black rounded-3xl p-10 shadow-2xl">
          <h2 className="text-3xl font-bold mb-8">Mesaj Gönderin</h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ad Soyad *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Adınız ve soyadınız" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-posta *</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          {...field}
                          placeholder="email@ornek.com"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefon</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="0532 123 45 67" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Konu</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Mesaj konusu" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mesaj *</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        className="min-h-[140px]"
                        placeholder="Mesajınızı buraya yazın..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full bg-[#FFD60A] hover:bg-[#e6c500] text-black font-semibold rounded-xl py-3 transition"
                disabled={contactMutation.isPending}
              >
                {contactMutation.isPending ? "Gönderiliyor..." : "Mesaj Gönder"}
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
