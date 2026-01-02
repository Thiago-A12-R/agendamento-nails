import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, Link } from "wouter";
import { useLoginClient, useLoginAdmin } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const clientSchema = z.object({
  name: z.string().min(2, "Nome muito curto"),
  phone: z.string().min(10, "Telefone inválido"),
});

const adminSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(4, "Senha muito curta"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const loginClient = useLoginClient();
  const loginAdmin = useLoginAdmin();

  const clientForm = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    defaultValues: { name: "", phone: "" },
  });

  const adminForm = useForm<z.infer<typeof adminSchema>>({
    resolver: zodResolver(adminSchema),
    defaultValues: { email: "", password: "" },
  });

  const onClientSubmit = (data: z.infer<typeof clientSchema>) => {
    loginClient.mutate(data, {
      onSuccess: () => {
        toast({ title: "Bem-vinda!", description: "Login realizado com sucesso." });
        setLocation("/dashboard");
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "Erro", description: error.message });
      },
    });
  };

  const onAdminSubmit = (data: z.infer<typeof adminSchema>) => {
    loginAdmin.mutate(data, {
      onSuccess: () => {
        toast({ title: "Bem-vinda, Admin!", description: "Acesso concedido." });
        setLocation("/admin");
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "Erro", description: error.message });
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50/50 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" asChild>
            <span className="font-display text-4xl text-primary font-bold cursor-pointer inline-block">Studio Glow</span>
          </Link>
          <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">
            Acesse sua conta
          </h2>
        </div>

        <Tabs defaultValue="client" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="client">Sou Cliente</TabsTrigger>
            <TabsTrigger value="admin">Sou Admin</TabsTrigger>
          </TabsList>

          <TabsContent value="client">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Login Cliente</CardTitle>
                <CardDescription>
                  Entre com seu nome e WhatsApp para agendar.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...clientForm}>
                  <form onSubmit={clientForm.handleSubmit(onClientSubmit)} className="space-y-4">
                    <FormField
                      control={clientForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Seu Nome</FormLabel>
                          <FormControl>
                            <Input placeholder="Maria Silva" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={clientForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>WhatsApp</FormLabel>
                          <FormControl>
                            <Input placeholder="11999999999" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={loginClient.isPending}>
                      {loginClient.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Entrar
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Área Administrativa</CardTitle>
                <CardDescription>
                  Acesso restrito para gerenciamento.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...adminForm}>
                  <form onSubmit={adminForm.handleSubmit(onAdminSubmit)} className="space-y-4">
                    <FormField
                      control={adminForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="admin@glow.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={adminForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Senha</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={loginAdmin.isPending}>
                      {loginAdmin.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Acessar Painel
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
