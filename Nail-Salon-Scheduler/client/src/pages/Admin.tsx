import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useServices, useCreateService, useDeleteService } from "@/hooks/use-services";
import { useAppointments, useUpdateAppointmentStatus } from "@/hooks/use-appointments";
import { useFeedbacks, useApproveFeedback, useDeleteFeedback } from "@/hooks/use-feedbacks";
import { useUser } from "@/hooks/use-auth";
import { Loader2, Trash2, Check, X, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const serviceSchema = z.object({
  name: z.string().min(2),
  price: z.coerce.number().positive(),
  duration: z.coerce.number().positive(),
  imageUrl: z.string().min(1),
});

export default function Admin() {
  const { user } = useUser();
  const { toast } = useToast();
  
  // Hooks
  const { data: services, isLoading: loadingServices } = useServices();
  const createService = useCreateService();
  const deleteService = useDeleteService();

  const { data: appointments, isLoading: loadingAppointments } = useAppointments();
  const updateStatus = useUpdateAppointmentStatus();

  const { data: feedbacks, isLoading: loadingFeedbacks } = useFeedbacks();
  const approveFeedback = useApproveFeedback();
  const deleteFeedback = useDeleteFeedback();

  // New Service Form
  const form = useForm<z.infer<typeof serviceSchema>>({
    resolver: zodResolver(serviceSchema),
    defaultValues: { name: "", price: 0, duration: 60, imageUrl: "" }
  });
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceImagePreview, setServiceImagePreview] = useState<string>("");

  const onCreateService = (data: z.infer<typeof serviceSchema>) => {
    createService.mutate(data, {
      onSuccess: () => {
        setIsServiceModalOpen(false);
        form.reset();
        toast({ title: "Serviço criado!" });
      }
    });
  };

  if (!user || user.role !== 'admin') {
    return <div className="flex items-center justify-center h-screen">Acesso Negado</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32">
        <h1 className="text-3xl font-bold mb-8">Painel Administrativo</h1>

        <Tabs defaultValue="appointments" className="space-y-6">
          <TabsList className="bg-white p-1 rounded-xl shadow-sm border">
            <TabsTrigger value="appointments" className="rounded-lg">Agendamentos</TabsTrigger>
            <TabsTrigger value="services" className="rounded-lg">Serviços</TabsTrigger>
            <TabsTrigger value="gallery" className="rounded-lg">Galeria</TabsTrigger>
            <TabsTrigger value="feedbacks" className="rounded-lg">Depoimentos</TabsTrigger>
          </TabsList>

          {/* APPOINTMENTS TAB */}
          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Agenda</CardTitle>
                <CardDescription>Confirme ou cancele agendamentos.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadingAppointments ? <Loader2 className="animate-spin" /> : (
                    appointments?.map((apt: any) => (
                      <div key={apt.id} className="flex flex-col md:flex-row justify-between items-center p-4 border rounded-lg hover:bg-gray-50">
                        <div className="mb-4 md:mb-0">
                          <p className="font-bold text-lg">{apt.clientName}</p>
                          <p className="text-sm text-gray-500">{apt.serviceName} • {apt.date} às {apt.time}</p>
                          <p className="text-xs text-gray-400">WhatsApp: {apt.clientPhone}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            apt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {apt.status}
                          </div>
                          {apt.status === 'pending' && (
                            <>
                              <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => updateStatus.mutate({ id: apt.id, status: 'confirmed' })}>
                                <Check className="w-4 h-4 mr-1" /> Confirmar
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => updateStatus.mutate({ id: apt.id, status: 'cancelled' })}>
                                <X className="w-4 h-4 mr-1" /> Cancelar
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SERVICES TAB */}
          <TabsContent value="services">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Meus Serviços</CardTitle>
                  <CardDescription>Adicione ou remova procedimentos.</CardDescription>
                </div>
                <Dialog open={isServiceModalOpen} onOpenChange={(open) => {
                  setIsServiceModalOpen(open);
                  if (!open) {
                    setServiceImagePreview("");
                    form.reset();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button><Plus className="w-4 h-4 mr-2" /> Novo Serviço</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Adicionar Serviço</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={form.handleSubmit(onCreateService)} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Nome</label>
                        <Input {...form.register("name")} placeholder="Ex: Banho de Gel" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Preço (R$)</label>
                          <Input type="number" step="0.01" {...form.register("price")} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Duração (min)</label>
                          <Input type="number" {...form.register("duration")} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Imagem do Serviço</label>
                        <Input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const base64 = event.target?.result as string;
                                form.setValue("imageUrl", base64);
                                setServiceImagePreview(base64);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          data-testid="input-service-image"
                        />
                        <p className="text-xs text-gray-500">ou</p>
                        <Input 
                          {...form.register("imageUrl")} 
                          placeholder="https://..." 
                          data-testid="input-service-url"
                        />
                        {serviceImagePreview && (
                          <div className="mt-2 rounded-lg overflow-hidden">
                            <img src={serviceImagePreview} alt="Preview" className="w-full h-32 object-cover" />
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={createService.isPending}>Salvar</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loadingServices ? <Loader2 className="animate-spin" /> : (
                    services?.map((service) => (
                      <div key={service.id} className="border rounded-xl p-4 flex flex-col gap-4">
                        <img src={service.imageUrl} alt={service.name} className="w-full h-32 object-cover rounded-lg" />
                        <div>
                          <h3 className="font-bold">{service.name}</h3>
                          <p className="text-sm text-gray-500">R$ {Number(service.price).toFixed(2)} • {service.duration} min</p>
                        </div>
                        <Button variant="destructive" size="sm" className="mt-auto w-full" 
                          onClick={() => deleteService.mutate(service.id)}>
                          <Trash2 className="w-4 h-4 mr-2" /> Excluir
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GALLERY TAB */}
          <TabsContent value="gallery">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Gerenciar Galeria</CardTitle>
                  <CardDescription>Adicione fotos dos seus trabalhos.</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button><Plus className="w-4 h-4 mr-2" /> Adicionar Foto</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Adicionar Foto à Galeria</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Foto do seu celular</label>
                        <Input id="galleryFile" type="file" accept="image/*" data-testid="input-gallery-file" />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Título (opcional)</label>
                        <Input id="galleryTitle" placeholder="Ex: Alongamento em Fibra" data-testid="input-gallery-title" />
                      </div>
                      <DialogFooter>
                        <Button onClick={() => {
                          const fileInput = document.getElementById("galleryFile") as HTMLInputElement;
                          const file = fileInput?.files?.[0];
                          const title = (document.getElementById("galleryTitle") as HTMLInputElement)?.value;
                          
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                              const base64 = e.target?.result as string;
                              fetch("/api/gallery", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ imageUrl: base64, title: title || null })
                              }).then(() => {
                                toast({ title: "Foto adicionada!" });
                                window.location.reload();
                              }).catch(() => {
                                toast({ title: "Erro ao adicionar foto", variant: "destructive" });
                              });
                            };
                            reader.readAsDataURL(file);
                          } else {
                            toast({ title: "Selecione uma foto", variant: "destructive" });
                          }
                        }} data-testid="button-gallery-save">Salvar</Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Gallery images would be displayed here */}
                  <p className="text-muted-foreground">Fotos da galeria aparecem em /gallery</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* FEEDBACKS TAB */}
          <TabsContent value="feedbacks">
            <Card>
              <CardHeader>
                <CardTitle>Moderação de Depoimentos</CardTitle>
                <CardDescription>Aprove os depoimentos para aparecerem na home.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadingFeedbacks ? <Loader2 className="animate-spin" /> : (
                    feedbacks?.map((fb: any) => (
                      <div key={fb.id} className="border rounded-lg p-4 flex justify-between items-start bg-white">
                        <div>
                          <p className="italic text-gray-600">"{fb.message}"</p>
                          <p className="text-sm font-bold mt-2 text-primary">- {fb.clientName}</p>
                          <p className="text-xs text-gray-400">Status: {fb.approved ? "Aprovado" : "Pendente"}</p>
                        </div>
                        <div className="flex gap-2">
                          {!fb.approved && (
                            <Button size="icon" variant="outline" className="text-green-600 hover:bg-green-50"
                              onClick={() => approveFeedback.mutate(fb.id)}>
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                          <Button size="icon" variant="outline" className="text-red-600 hover:bg-red-50"
                            onClick={() => deleteFeedback.mutate(fb.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
