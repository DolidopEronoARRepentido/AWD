import { useMe, useLogin, useLogout, getMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading, error } = useMe({
    query: {
      queryKey: getMeQueryKey(),
      retry: false,
    },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        queryClient.setQueryData(getMeQueryKey(), data);
        if (data.isAdmin) {
          setLocation("/panel");
        } else {
          setLocation("/");
        }
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Error al iniciar sesión",
          description: err.data?.error || "Credenciales incorrectas",
        });
      }
    }
  });

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        queryClient.setQueryData(getMeQueryKey(), null);
        setLocation("/login");
      }
    }
  });

  return {
    user: error ? null : user,
    isLoading,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}