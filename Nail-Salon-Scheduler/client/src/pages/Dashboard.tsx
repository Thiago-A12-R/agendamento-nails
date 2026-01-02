import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useUser } from "@/hooks/use-auth";
import { useServices } from "@/hooks/use-services";
import { useCreateAppointment, useAppointments } from "@/hooks/use-appointments";
import { useCreateFeedback } from "@/hooks/use-feedbacks";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2, Check, Clock, Copy, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Dashboard() {
  const { user } = useUser();
  const { toast } = useToast();
  
  // States for booking flow
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentTimer, setPaymentTimer] = useState(600); // 10 minutes in seconds

  // Data fetching
  const { data: services } = useServices();
  const { data: myAppointments } = useAppointments();
  const createAppointment = useCreateAppointment();
  const createFeedback = useCreateFeedback();
  
  // Feedback state
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showPayment && paymentTimer > 0) {
      interval = setInterval(() => setPaymentTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [showPayment, paymentTimer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const selectedService = services?.find(s => s.id.toString() === selectedServiceId);
  const totalPrice = selectedService ? Number(selectedService.price) : 0;
  const depositAmount = totalPrice / 2;

  const handleBooking = () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    
    // Show payment modal first
    setShowPayment(true);
  };

  const confirmPaymentAndBook = () => {
    if (!selectedService || !selectedDate || !selectedTime || !user) return;

    createAppointment.mutate({
      serviceId: selectedService.id,
      date: format(selectedDate, "yyyy-MM-dd"),
      time: selectedTime,
      totalPrice: totalPrice,
      depositAmount: depositAmount,
      userId: user.id,
    }, {
      onSuccess: () => {
        setShowPayment(false);
        toast({ title: "Agendamento realizado!", description: "Aguarde a confirmação pelo WhatsApp." });
        
        // Redirect to WhatsApp logic would go here
        const message = `Olá, acabei de agendar ${selectedService.name} para dia ${format(selectedDate, "dd/MM")} às ${selectedTime}. Já fiz o PIX do sinal!`;
        window.open(`https://wa.me/5588921662155?text=${encodeURIComponent(message)}`, '_blank');
      }
    });
  };

  const submitFeedback = () => {
    if (!user) return;
    createFeedback.mutate({
      userId: user.id,
      message: feedbackMsg,
    }, {
      onSuccess: () => {
        setIsFeedbackOpen(false);
        setFeedbackMsg("");
        toast({ title: "Obrigada!", description: "Seu depoimento foi enviado para análise." });
      }
    });
  };

  if (!user) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-pink-50/30 pb-20">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* LEFT COLUMN: Booking Form */}
          <div className="w-full md:w-2/3 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-pink-100/50 border border-pink-100">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Plus className="w-6 h-6 text-primary" />
                Novo Agendamento
              </h2>

              <div className="space-y-6">
                {/* 1. Service Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Escolha o Procedimento</label>
                  <Select onValueChange={setSelectedServiceId}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Selecione um serviço..." />
                    </SelectTrigger>
                    <SelectContent>
                      {services?.map(s => (
                        <SelectItem key={s.id} value={s.id.toString()}>
                          {s.name} - R$ {Number(s.price).toFixed(2)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* 2. Date Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Data</label>
                    <div className="border rounded-xl p-4 bg-white">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="rounded-md border-none w-full flex justify-center"
                        locale={ptBR}
                        disabled={(date) => date < new Date()}
                      />
                    </div>
                  </div>

                  {/* 3. Time Selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Horário</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"].map(time => (
                        <Button 
                          key={time}
                          variant={selectedTime === time ? "default" : "outline"}
                          className={`rounded-xl ${selectedTime === time ? "bg-primary text-white" : ""}`}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Summary */}
                {selectedService && selectedDate && selectedTime && (
                  <div className="bg-secondary/30 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-lg">Resumo do Agendamento</h3>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Serviço:</span>
                      <span className="font-medium">{selectedService.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Data e Hora:</span>
                      <span className="font-medium">{format(selectedDate, "dd/MM/yyyy")} às {selectedTime}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t">
                      <span className="text-muted-foreground">Total:</span>
                      <span className="font-bold">R$ {totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-primary font-medium">
                      <span>Sinal (50%):</span>
                      <span>R$ {depositAmount.toFixed(2)}</span>
                    </div>

                    <Button 
                      className="w-full mt-4 text-lg h-12 rounded-xl" 
                      onClick={handleBooking}
                    >
                      Ir para Pagamento
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: My Appointments & Feedback */}
          <div className="w-full md:w-1/3 space-y-6">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Meus Agendamentos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {myAppointments?.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Nenhum agendamento ainda.</p>
                ) : (
                  myAppointments?.map((apt: any) => (
                    <div key={apt.id} className="bg-white border rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{apt.serviceName}</p>
                        <p className="text-sm text-muted-foreground">{apt.date} às {apt.time}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        apt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {apt.status === 'pending' ? 'Pendente' : 
                         apt.status === 'confirmed' ? 'Confirmado' : 'Cancelado'}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-none">
              <CardContent className="p-6 text-center space-y-4">
                <h3 className="font-display text-2xl text-primary">Amou o resultado?</h3>
                <p className="text-sm text-muted-foreground">Deixe seu depoimento e apareça no nosso site!</p>
                <Dialog open={isFeedbackOpen} onOpenChange={setIsFeedbackOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full bg-white">Enviar Depoimento</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Seu Depoimento</DialogTitle>
                    </DialogHeader>
                    <Textarea 
                      placeholder="Escreva aqui sua mensagem..." 
                      value={feedbackMsg}
                      onChange={(e) => setFeedbackMsg(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <DialogFooter>
                      <Button onClick={submitFeedback} disabled={createFeedback.isPending}>
                        Enviar
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Pagamento do Sinal via PIX</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold text-primary font-mono">{formatTime(paymentTimer)}</div>
              <p className="text-sm text-muted-foreground">Tempo restante para pagar</p>
            </div>

            <div className="bg-gray-100 p-4 rounded-xl space-y-3">
              <p className="text-sm font-medium text-center text-gray-600">Chave PIX (Copia e Cola)</p>
              <div className="flex items-center gap-2 bg-white p-2 rounded-lg border">
                <code className="text-xs flex-1 truncate">79fba454-0bbd-4a73-bde0-7aa0bea9b25f</code>
                <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => {
                  navigator.clipboard.writeText("79fba454-0bbd-4a73-bde0-7aa0bea9b25f");
                  toast({ description: "Chave PIX copiada!" });
                }}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Valor do Sinal</p>
              <p className="text-2xl font-bold text-primary">R$ {depositAmount.toFixed(2)}</p>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-col gap-2">
            <Button className="w-full text-lg h-12" onClick={confirmPaymentAndBook} disabled={createAppointment.isPending}>
              {createAppointment.isPending ? <Loader2 className="animate-spin" /> : "Já fiz o pagamento"}
            </Button>
            <Button variant="ghost" onClick={() => setShowPayment(false)}>Cancelar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
