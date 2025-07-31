import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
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
              <TabsList className="grid w-full grid-cols-2 bg-gray-800">
                <TabsTrigger value="properties" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  İlan Yönetimi
                </TabsTrigger>
                <TabsTrigger value="consultants" className="text-white data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">
                  Danışman Yönetimi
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
