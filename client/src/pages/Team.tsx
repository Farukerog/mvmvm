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
              <div className="flex flex-col items-center justify-center py-24">
                {/* MVM Logo Animation */}
                <div className="relative mb-8">
                  <div className="w-24 h-24 border-4 border-gray-700 rounded-full animate-spin">
                    <div className="absolute top-0 left-0 w-6 h-6 bg-mvm-yellow rounded-full animate-bounce"></div>
                  </div>
                  <div className="absolute inset-0 w-24 h-24 border-4 border-mvm-yellow/30 rounded-full animate-pulse"></div>
                </div>
                
                {/* Loading Text */}
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    <span className="text-mvm-yellow">MVM</span> Ekibi Yükleniyor
                  </h3>
                  <div className="flex items-center gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-mvm-yellow rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      ></div>
                    ))}
                  </div>
                </div>
                
                {/* Background Animation */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="absolute -top-4 -left-4 w-8 h-8 bg-mvm-yellow/10 rounded-full animate-ping"></div>
                  <div className="absolute top-1/3 -right-4 w-6 h-6 bg-mvm-yellow/20 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
                  <div className="absolute -bottom-4 left-1/3 w-4 h-4 bg-mvm-yellow/15 rounded-full animate-ping" style={{ animationDelay: '2s' }}></div>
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {consultants.map((consultant, index) => (
                  <div key={consultant.id} className="group relative">
                    {/* Animated gradient border effect */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-mvm-yellow via-yellow-400 to-mvm-yellow rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-500 animate-pulse"></div>
                    
                    {/* Main card */}
                    <Card className="relative bg-gradient-to-br from-black via-gray-900 to-black border-gray-800 rounded-2xl overflow-hidden transform transition-all duration-500 group-hover:scale-[1.02] group-hover:-translate-y-2">
                      {/* Background geometric pattern */}
                      <div className="absolute inset-0 opacity-5">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-mvm-yellow rotate-45 transform translate-x-16 -translate-y-16"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-mvm-yellow/30 rotate-12 transform -translate-x-12 translate-y-12"></div>
                      </div>
                      
                      <CardContent className="relative p-0">
                        {/* Profile Image Section */}
                        <div className="relative h-64 overflow-hidden">
                          {consultant.imageUrl ? (
                            <img
                              src={consultant.imageUrl}
                              alt={consultant.name}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-800 via-gray-900 to-black flex items-center justify-center">
                              <User className="w-20 h-20 text-gray-600" />
                            </div>
                          )}
                          
                          {/* Gradient overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                          
                          {/* Floating contact badges */}
                          <div className="absolute top-4 right-4 flex flex-col gap-2">
                            {consultant.phone && (
                              <div className="bg-black/70 backdrop-blur-sm p-2 rounded-full border border-mvm-yellow/30 transition-all duration-300 hover:bg-mvm-yellow/20">
                                <Phone className="w-4 h-4 text-mvm-yellow" />
                              </div>
                            )}
                            {consultant.email && (
                              <div className="bg-black/70 backdrop-blur-sm p-2 rounded-full border border-mvm-yellow/30 transition-all duration-300 hover:bg-mvm-yellow/20">
                                <Mail className="w-4 h-4 text-mvm-yellow" />
                              </div>
                            )}
                          </div>
                          
                          {/* Name overlay */}
                          <div className="absolute bottom-0 left-0 right-0 p-6">
                            <div className="transform transition-transform duration-500 group-hover:translate-y-0">
                              <h3 className="text-2xl font-bold text-white mb-1 drop-shadow-lg">
                                {consultant.name}
                              </h3>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-0.5 bg-mvm-yellow"></div>
                                <p className="text-mvm-yellow font-semibold text-sm uppercase tracking-wide">
                                  {consultant.title}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Content Section */}
                        <div className="p-6 space-y-4">
                          {/* Bio with animated expand */}
                          {consultant.bio && (
                            <div className="relative">
                              <p className="text-gray-300 text-sm leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                                {consultant.bio}
                              </p>
                              <div className="absolute bottom-0 right-0 bg-gradient-to-l from-black via-black to-transparent w-16 h-6 group-hover:opacity-0 transition-opacity"></div>
                            </div>
                          )}

                          {/* Contact Details */}
                          <div className="flex justify-between items-center pt-4 border-t border-gray-800">
                            <div className="flex gap-4">
                              {consultant.phone && (
                                <div className="group/contact cursor-pointer">
                                  <div className="flex items-center gap-2 text-sm text-gray-400 group-hover/contact:text-mvm-yellow transition-colors">
                                    <Phone className="w-4 h-4" />
                                    <span className="font-mono">{consultant.phone}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {consultant.email && (
                              <div className="group/contact cursor-pointer">
                                <div className="flex items-center gap-2 text-sm text-gray-400 group-hover/contact:text-mvm-yellow transition-colors">
                                  <Mail className="w-4 h-4" />
                                  <span className="truncate max-w-32">{consultant.email}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Hover action */}
                          <div className="absolute inset-x-6 bottom-6 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                            <div className="bg-mvm-yellow text-black text-center py-2 px-4 rounded-lg font-semibold text-sm shadow-lg">
                              İletişime Geç
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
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