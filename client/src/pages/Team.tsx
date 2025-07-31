import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, User } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Consultant {
  id: string;
  name: string;
  title: string;
  phone?: string;
  email?: string;
  bio?: string;
  imageUrl?: string;
}

export default function Team() {
  const { data: consultants = [], isLoading } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section 
          className="py-12 relative"
          style={{
            background: `
              radial-gradient(circle at 20% 50%, rgba(234, 216, 37, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 50%, rgba(234, 216, 37, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 40% 30%, rgba(50, 50, 50, 0.8) 0%, transparent 60%),
              linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%)
            `
          }}
        >
          <div className="absolute inset-0 bg-black/70"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="text-mvm-yellow">EKİBİMİZ</span>
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Gayrimenkul sektöründe uzman kadromuzla size en iyi hizmeti sunuyoruz.
            </p>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-gray-700 border-t-mvm-yellow rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-mvm-yellow font-semibold">Ekip üyeleri yükleniyor...</p>
                </div>
              </div>
            ) : consultants.length === 0 ? (
              <div className="text-center py-16">
                <User className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  Henüz ekip üyesi eklenmemiş
                </h3>
                <p className="text-gray-500">
                  Yakında burada ekibimizi görüntüleyebileceksiniz.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 justify-items-center">
                {consultants.map((consultant, index) => (
                  <div key={consultant.id} className="group relative">
                    {/* MVM Style Consultant Card */}
                    <div className="relative w-80 h-[520px] bg-white rounded-3xl shadow-2xl transform transition-all duration-500 group-hover:scale-105 group-hover:shadow-3xl overflow-hidden">
                      {/* Admin Uploaded Card Background Image */}
                      <div className="relative w-full h-full">
                        {consultant.imageUrl ? (
                          <img
                            src={consultant.imageUrl}
                            alt={consultant.name}
                            className="w-full h-full object-cover rounded-3xl"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-yellow-400 via-yellow-300 to-yellow-500 rounded-3xl flex flex-col">
                            {/* Default MVM Logo */}
                            <div className="absolute top-6 left-6 z-10">
                              <div className="bg-black px-4 py-2 rounded-lg">
                                <span className="text-white font-bold text-lg">MVM</span>
                                <div className="text-white text-xs font-medium">gayrimenkul</div>
                              </div>
                            </div>

                            {/* Default Profile Placeholder */}
                            <div className="flex-1 flex items-center justify-center mt-16 mx-6">
                              <div className="w-full h-48 rounded-2xl bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                                <User className="w-16 h-16 text-gray-400" />
                              </div>
                            </div>

                            {/* Default Content Section */}
                            <div className="bg-gradient-to-t from-black via-black/95 to-transparent p-6 text-white">
                              {/* Name */}
                              <h3 className="text-xl font-bold mb-1 text-center">
                                {consultant.name.toUpperCase()}
                              </h3>

                              {/* Title */}
                              <p className="text-gray-300 text-sm text-center mb-4">
                                {consultant.title}
                              </p>

                              {/* Contact Info */}
                              <div className="space-y-2">
                                {consultant.phone && (
                                  <div className="text-center">
                                    <p className="text-white font-bold text-lg">
                                      {consultant.phone}
                                    </p>
                                  </div>
                                )}
                                
                                {consultant.email && (
                                  <div className="text-center">
                                    <p className="text-gray-300 text-sm">
                                      {consultant.email}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Decorative corner element */}
                            <div className="absolute bottom-4 right-4 w-8 h-8 border-2 border-yellow-400 rounded transform rotate-45"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}