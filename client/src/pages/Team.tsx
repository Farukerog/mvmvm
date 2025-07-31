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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="bg-gray-900 border-gray-800 animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-48 bg-gray-800 rounded-lg mb-4"></div>
                      <div className="h-6 bg-gray-800 rounded mb-2"></div>
                      <div className="h-4 bg-gray-800 rounded mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-800 rounded"></div>
                        <div className="h-4 bg-gray-800 rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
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
                {consultants.map((consultant) => (
                  <Card key={consultant.id} className="bg-gray-900 border-gray-800 hover:border-mvm-yellow transition-colors group">
                    <CardContent className="p-6">
                      {/* Profile Image */}
                      <div className="relative mb-6">
                        {consultant.imageUrl ? (
                          <img
                            src={consultant.imageUrl}
                            alt={consultant.name}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-48 bg-gray-800 rounded-lg flex items-center justify-center">
                            <User className="w-16 h-16 text-gray-600" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/20 rounded-lg group-hover:bg-black/10 transition-colors"></div>
                      </div>

                      {/* Name and Title */}
                      <div className="text-center mb-4">
                        <h3 className="text-xl font-bold text-white mb-1">
                          {consultant.name}
                        </h3>
                        <p className="text-mvm-yellow font-medium">
                          {consultant.title}
                        </p>
                      </div>

                      {/* Bio */}
                      {consultant.bio && (
                        <p className="text-gray-300 text-sm mb-4 overflow-hidden" style={{ 
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical' 
                        }}>
                          {consultant.bio}
                        </p>
                      )}

                      {/* Contact Info */}
                      <div className="space-y-2">
                        {consultant.phone && (
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Phone className="w-4 h-4 text-mvm-yellow" />
                            <span>{consultant.phone}</span>
                          </div>
                        )}
                        {consultant.email && (
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Mail className="w-4 h-4 text-mvm-yellow" />
                            <span>{consultant.email}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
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