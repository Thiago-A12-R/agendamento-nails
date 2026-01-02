import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { FeedbackCarousel } from "@/components/FeedbackCarousel";
import { Button } from "@/components/ui/button";
import { useServices } from "@/hooks/use-services";
import { MapPin, Phone, Instagram, CalendarCheck } from "lucide-react";

export default function Home() {
  const { data: services, isLoading } = useServices();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 bg-gradient-to-b from-pink-50 to-white overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-pink-100/50 rounded-l-[100px] -z-10 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-1/3 h-full bg-yellow-100/30 rounded-r-[100px] -z-10 blur-3xl" />

        <div className="container mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6 text-center md:text-left">
            <span className="inline-block px-4 py-1 rounded-full bg-accent/10 text-accent font-semibold text-sm tracking-wider uppercase">
              Bem-vinda ao Studio Glow
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-foreground leading-tight">
              Realce sua <span className="text-primary font-display block mt-2 text-6xl md:text-8xl">Beleza Natural</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto md:mx-0">
              Especialistas em alongamento, esmaltação em gel e nail art. 
              Um espaço pensado para o seu conforto e autoestima.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link href="/login" asChild>
                <Button size="lg" className="rounded-full px-8 text-lg shadow-pink-200 shadow-xl">
                  Agendar Agora
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="rounded-full px-8 text-lg border-2">
                Conhecer Serviços
              </Button>
            </div>
          </div>
          
          <div className="flex-1 relative">
            {/* abstract shape for image container */}
            <div className="relative z-10 w-full aspect-square max-w-md mx-auto">
              {/* Unsplash image of beautiful nails */}
              {/* woman with nice manicure */}
              <img 
                src="https://images.unsplash.com/photo-1632345031435-8727f6897d53?q=80&w=1000&auto=format&fit=crop" 
                alt="Manicure"
                className="w-full h-full object-cover rounded-[2rem] shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500"
              />
              {/* Floating badge */}
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3 animate-bounce duration-[3000ms]">
                <div className="bg-green-100 p-2 rounded-full">
                  <CalendarCheck className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Disponibilidade</p>
                  <p className="font-bold text-sm">Agenda Aberta</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-white" id="services">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-bold text-foreground">Nossos Serviços</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Trabalhamos com materiais de alta qualidade e técnicas avançadas para garantir durabilidade e acabamento perfeito.
            </p>
          </div>

          {isLoading ? (
            <div className="text-center">Carregando serviços...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services?.map((service) => (
                <div key={service.id} className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all border border-pink-50 hover:-translate-y-1">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4 bg-gray-100">
                    <img 
                      src={service.imageUrl || "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80"} 
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-3 px-2 pb-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-xl">{service.name}</h3>
                      <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full text-sm font-semibold">
                        R$ {Number(service.price).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground gap-4">
                      <span>⏱ {service.duration} min</span>
                    </div>
                    <Link href="/login" asChild>
                      <Button className="w-full mt-2 rounded-xl" variant="outline">
                        Agendar
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Feedbacks Section */}
      <section className="py-24 bg-secondary/30 relative">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-12">O que dizem nossas clientes</h2>
          <FeedbackCarousel />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-white py-16 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h3 className="font-display text-4xl text-primary">Studio Glow</h3>
            <p className="text-gray-400">
              Sua beleza é nossa inspiração. Venha viver uma experiência única de cuidado e autoestima.
            </p>
            <div className="flex gap-4">
              <Button size="icon" variant="ghost" className="rounded-full hover:bg-white/10">
                <Instagram className="w-5 h-5" />
              </Button>
              <Button size="icon" variant="ghost" className="rounded-full hover:bg-white/10">
                <Phone className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-bold text-lg">Links Rápidos</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/" className="hover:text-primary transition-colors">Início</Link></li>
              <li><Link href="#services" className="hover:text-primary transition-colors">Serviços</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">Área do Cliente</Link></li>
              <li><Link href="/admin-login" className="hover:text-primary transition-colors">Administração</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-lg">Localização</h4>
            <div className="flex items-start gap-3 text-gray-400">
              <MapPin className="w-5 h-5 mt-1 shrink-0 text-primary" />
              <p>Av. John sanford Junco 673</p>
            </div>
            <Button 
              onClick={() => window.open('https://wa.me/5588921662155', '_blank')}
              className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl"
            >
              <Phone className="w-4 h-4 mr-2" />
              Chamar no WhatsApp
            </Button>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} Studio Glow Nails. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
