import { useQuery } from "@tanstack/react-query";
import { User } from "@shared/schema";

export function useAuth() {
  // Admin paneli kendi login sistemi kullandığı için Replit Auth devre dışı
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: false, // Devre dışı bırak
  });

  return {
    user,
    isLoading: false,
    isAuthenticated: false, // Admin paneli kendi sistemi kullanıyor
  };
}
