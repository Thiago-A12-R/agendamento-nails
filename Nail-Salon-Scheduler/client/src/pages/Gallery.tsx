import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Loader2 } from "lucide-react";

interface GalleryImage {
  id: number;
  imageUrl: string;
  title?: string;
  createdAt: string;
}

export default function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch("/api/gallery");
        const data = await res.json();
        setImages(data);
      } catch (err) {
        console.error("Error fetching gallery:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGallery();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-pink-50/30">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Nossa Galeria</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Veja os trabalhos realizados e inspire-se com os resultados dos nossos procedimentos.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-96">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Galeria vazia. Em breve teremos fotos dos nossos trabalhos!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((image) => (
              <div key={image.id} className="group overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all border border-pink-100">
                <div className="aspect-square overflow-hidden bg-gray-100">
                  <img 
                    src={image.imageUrl} 
                    alt={image.title || "Gallery image"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                {image.title && (
                  <div className="p-4 bg-white">
                    <p className="font-semibold text-foreground">{image.title}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
