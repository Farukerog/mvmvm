import { useQuery } from "@tanstack/react-query";
import { Property } from "@shared/schema";
import { Button } from "@/components/ui/button";

export default function PropertyListings() {
  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="mvm-yellow-text text-3xl font-bold text-center mb-12">İLANLARIMIZ</h2>
          
          <div className="flex flex-col items-center justify-center py-16">
            {/* MVM Logo Animation */}
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-gray-700 rounded-full animate-spin">
                <div className="absolute top-0 left-0 w-5 h-5 bg-mvm-yellow rounded-full animate-bounce"></div>
              </div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-mvm-yellow/30 rounded-full animate-pulse"></div>
            </div>
            
            {/* Loading Text */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-2">
                <span className="text-mvm-yellow">İlanlar</span> Yükleniyor
              </h3>
              <div className="flex items-center gap-1 justify-center">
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
              <div className="absolute top-1/4 left-1/4 w-6 h-6 bg-mvm-yellow/10 rounded-full animate-ping"></div>
              <div className="absolute top-3/4 right-1/4 w-4 h-4 bg-mvm-yellow/20 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-1/4 left-3/4 w-5 h-5 bg-mvm-yellow/15 rounded-full animate-ping" style={{ animationDelay: '2s' }}></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="mvm-yellow-text text-3xl font-bold text-center mb-12">İLANLARIMIZ</h2>
        
        {properties.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl">Henüz ilan bulunmamaktadır.</p>
            <p className="text-sm mt-2">Yakında yeni ilanlar eklenecektir.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {properties.slice(0, 4).map((property) => (
              <div key={property.id} className="property-card border-2 mvm-yellow-border rounded-lg overflow-hidden bg-gray-900">
                <img 
                  src={property.imageUrl || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"} 
                  alt={property.title} 
                  className="w-full h-48 object-cover" 
                />
                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="text-white">
                      <h3 className="font-semibold text-lg">{property.title}</h3>
                      <p className="text-gray-300 text-sm">{property.location}</p>
                      {property.brutArea && property.netArea && (
                        <p className="text-gray-300 text-sm">
                          Brüt: {property.brutArea} m² - Net: {property.netArea} m²
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="mvm-yellow-text font-bold text-xl">
                        ₺ {property.price.toLocaleString('tr-TR')}
                      </p>
                      <div className="flex items-center mt-2">
                        <div className="w-8 h-8 rounded-full bg-gray-600 border-2 border-white mr-2"></div>
                        <i className="fas fa-heart text-gray-400 hover:text-mvm-yellow cursor-pointer transition-colors"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {properties.length > 4 && (
          <div className="text-center mt-12">
            <Button className="mvm-yellow px-8 py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors">
              Daha Fazla İlan Gör
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
