import { useQuery } from "@tanstack/react-query";
import { Property } from "@shared/schema";
import { Button } from "@/components/ui/button";

export default function PropertyListings() {
  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-black">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="mvm-yellow-text text-3xl font-bold text-center mb-12">İLANLARIMIZ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="border-2 mvm-yellow-border rounded-lg overflow-hidden bg-gray-900 animate-pulse">
                <div className="w-full h-48 bg-gray-700"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-black">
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
