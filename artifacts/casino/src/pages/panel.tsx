import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListUsers, getListUsersQueryKey, useCreateUser, useUpdateUser, useDeleteUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Shield, Trash2, Edit2, Check, X, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Checkbox } from "@/components/ui/checkbox";

const createUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  balance: z.coerce.number().min(0),
  isAdmin: z.boolean().default(false),
});

export default function Panel() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading) {
      if (!user) setLocation("/login");
      else if (!user.isAdmin) setLocation("/");
    }
  }, [user, authLoading, setLocation]);

  const { data: users, isLoading: usersLoading } = useListUsers({
    query: { queryKey: getListUsersQueryKey(), enabled: !!user?.isAdmin }
  });

  const createUserMutation = useCreateUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        toast({ title: "Usuario creado exitosamente" });
        setIsCreateOpen(false);
        form.reset();
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error al crear", description: err.data?.error });
      }
    }
  });

  const updateUserMutation = useUpdateUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        setEditingId(null);
        toast({ title: "Usuario actualizado" });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.data?.error })
    }
  });

  const deleteUserMutation = useDeleteUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        toast({ title: "Usuario eliminado" });
      },
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.data?.error })
    }
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBalance, setEditBalance] = useState<string>("");

  const form = useForm<z.infer<typeof createUserSchema>>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      username: "",
      password: "",
      balance: 1000,
      isAdmin: false,
    },
  });

  const onSubmitCreate = (values: z.infer<typeof createUserSchema>) => {
    createUserMutation.mutate({ data: values });
  };

  const handleEditSave = (id: number) => {
    const bal = Number(editBalance);
    if (isNaN(bal)) return;
    updateUserMutation.mutate({ id, data: { balance: bal } });
  };

  if (authLoading || !user?.isAdmin) return null;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Shield className="text-primary" /> Panel de Administración
            </h1>
            <p className="text-muted-foreground mt-1">Gestioná usuarios y saldos</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus size={16} /> Nuevo Usuario
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Crear Usuario</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4 pt-4">
                  <FormField control={form.control} name="username" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Usuario</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña</FormLabel>
                      <FormControl><Input type="password" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="balance" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Saldo Inicial ($)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="isAdmin" render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Privilegios de Administrador</FormLabel>
                      </div>
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                    {createUserMutation.isPending ? "Creando..." : "Crear Usuario"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground uppercase font-semibold text-xs">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Usuario</th>
                  <th className="px-6 py-4">Rol</th>
                  <th className="px-6 py-4 text-right">Saldo</th>
                  <th className="px-6 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {usersLoading ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Cargando usuarios...</td></tr>
                ) : users?.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No hay usuarios</td></tr>
                ) : (
                  users?.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 text-muted-foreground">#{u.id}</td>
                      <td className="px-6 py-4 font-medium">{u.username}</td>
                      <td className="px-6 py-4">
                        {u.isAdmin ? 
                          <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs font-bold">ADMIN</span> : 
                          <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs">JUGADOR</span>
                        }
                      </td>
                      <td className="px-6 py-4 text-right">
                        {editingId === u.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <Input 
                              type="number" 
                              value={editBalance} 
                              onChange={(e) => setEditBalance(e.target.value)}
                              className="w-24 h-8 text-right bg-background"
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500 hover:text-green-400 hover:bg-green-500/10" onClick={() => handleEditSave(u.id)}>
                              <Check size={14} />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => setEditingId(null)}>
                              <X size={14} />
                            </Button>
                          </div>
                        ) : (
                          <span className="font-mono text-lg font-bold">${Number(u.balance ?? 0).toLocaleString('es-AR', {minimumFractionDigits:2})}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-muted-foreground hover:text-primary"
                            onClick={() => { setEditingId(u.id); setEditBalance(String(u.balance ?? 0)); }}
                            disabled={editingId === u.id}
                          >
                            <Edit2 size={16} />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => {
                              if(confirm(`¿Estás seguro de eliminar a ${u.username}?`)) {
                                deleteUserMutation.mutate({ id: u.id });
                              }
                            }}
                            disabled={u.id === user.id} // prevent self-delete
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}