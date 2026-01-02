import { useFeedbacks } from "@/hooks/use-feedbacks";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

export function FeedbackCarousel() {
  const { data: feedbacks, isLoading } = useFeedbacks();
  
  // Only show approved feedbacks on the home page
  const approvedFeedbacks = feedbacks?.filter(f => f.approved) || [];

  if (isLoading) return <div className="h-48 flex items-center justify-center">Carregando depoimentos...</div>;
  if (approvedFeedbacks.length === 0) return null;

  return (
    <Carousel
      plugins={[Autoplay({ delay: 4000 })]}
      className="w-full max-w-4xl mx-auto"
    >
      <CarouselContent>
        {approvedFeedbacks.map((feedback) => (
          <CarouselItem key={feedback.id} className="md:basis-1/2 lg:basis-1/3">
            <div className="p-1">
              <Card className="border-none shadow-none bg-transparent">
                <CardContent className="flex flex-col items-center text-center p-6 bg-white/50 backdrop-blur-sm rounded-xl border border-pink-100">
                  <Quote className="w-8 h-8 text-accent mb-4 opacity-50" />
                  <p className="text-muted-foreground italic mb-4">"{feedback.message}"</p>
                  <p className="font-semibold text-primary">{feedback.clientName}</p>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="hidden md:flex" />
      <CarouselNext className="hidden md:flex" />
    </Carousel>
  );
}
