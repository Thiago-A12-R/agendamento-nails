import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const ADMIN_EMAIL = "kauannysousa.gt@gmail.com";
const ADMIN_PASSWORD = "meuDeus01";
const WHATSAPP_NUMBER = "+5588921662155";

// In-memory image storage
const imageStorage = new Map<string, { data: string; filename: string }>();

// Extend session type
declare module "express-session" {
  interface SessionData {
    userId?: number;
    isAdmin?: boolean;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const SessionStore = MemoryStore(session);
  app.use(
    session({
      secret: "studio-glow-secret",
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({
        checkPeriod: 86400000,
      }),
      cookie: { secure: process.env.NODE_ENV === "production" },
    })
  );

  // === UPLOAD ===

  app.post(api.upload.image.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    
    try {
      const { file, filename } = api.upload.image.input.parse(req.body);
      const id = Date.now().toString();
      const finalFilename = filename || `image-${id}`;
      imageStorage.set(id, { data: file, filename: finalFilename });
      res.status(201).json({
        id,
        url: `data:image/jpeg;base64,${file}`,
        filename: finalFilename,
      });
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // === AUTH ===

  app.post(api.auth.loginClient.path, async (req, res) => {
    try {
      const { name, phone } = api.auth.loginClient.input.parse(req.body);
      let user = await storage.getUserByPhone(phone);
      if (!user) {
        user = await storage.createUser({ name, phone, role: 'client' });
      }
      req.session.userId = user.id;
      req.session.isAdmin = false;
      res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.loginAdmin.path, async (req, res) => {
    try {
      const { email, password } = api.auth.loginAdmin.input.parse(req.body);
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        // Find or create admin user record for consistency, or just fake it
        // Let's check if an admin user exists, if not create one
        let admin = await storage.getUserByPhone("0000000000"); // Mock phone for admin
        if (!admin) {
          admin = await storage.createUser({ name: "Admin", phone: "0000000000", role: "admin" });
        }
        
        req.session.userId = admin.id;
        req.session.isAdmin = true;
        res.json({ message: "Login successful", user: admin });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) {
      return res.json(null);
    }
    const user = await storage.getUser(req.session.userId);
    res.json(user || null);
  });

  // === SERVICES ===

  app.get(api.services.list.path, async (_req, res) => {
    const services = await storage.getServices();
    res.json(services);
  });

  app.post(api.services.create.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    const input = api.services.create.input.parse(req.body);
    const service = await storage.createService(input);
    res.status(201).json(service);
  });

  app.put(api.services.update.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    const input = api.services.update.input.parse(req.body);
    const service = await storage.updateService(Number(req.params.id), input);
    res.json(service);
  });

  app.delete(api.services.delete.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteService(Number(req.params.id));
    res.status(204).end();
  });

  // === APPOINTMENTS ===

  app.post(api.appointments.create.path, async (req, res) => {
    try {
      const input = api.appointments.create.input.parse(req.body);
      const userId = req.session.userId || input.userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Must be logged in" });
      }

      const appt = await storage.createAppointment({ ...input, userId });
      res.status(201).json(appt);
    } catch (err) {
      if (err instanceof z.ZodError) {
         res.status(400).json({ message: "Validation failed" });
      } else {
         res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.get(api.appointments.list.path, async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ message: "Unauthorized" });
    
    // If admin, show all. If client, show only theirs.
    const userId = req.session.isAdmin ? undefined : req.session.userId;
    const appts = await storage.getAppointments(userId);
    res.json(appts);
  });

  app.patch(api.appointments.updateStatus.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    const { status } = api.appointments.updateStatus.input.parse(req.body);
    const appt = await storage.updateAppointmentStatus(Number(req.params.id), status);
    res.json(appt);
  });

  // === FEEDBACKS ===

  app.post(api.feedbacks.create.path, async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ message: "Unauthorized" });
    const input = api.feedbacks.create.input.parse(req.body);
    const feedback = await storage.createFeedback({ ...input, userId: req.session.userId });
    res.status(201).json(feedback);
  });

  app.get(api.feedbacks.list.path, async (req, res) => {
    // If admin, show all. If public, show approved only.
    const approvedOnly = !req.session.isAdmin;
    const feedbacks = await storage.getFeedbacks(approvedOnly);
    res.json(feedbacks);
  });

  app.patch(api.feedbacks.approve.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    const feedback = await storage.approveFeedback(Number(req.params.id));
    res.json(feedback);
  });

  app.delete(api.feedbacks.delete.path, async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteFeedback(Number(req.params.id));
    res.status(204).end();
  });

  // === GALLERY ===

  app.get("/api/gallery", async (req, res) => {
    const images = await storage.getGalleryImages();
    res.json(images);
  });

  app.post("/api/gallery", async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    try {
      const { imageUrl, title } = req.body;
      if (!imageUrl) return res.status(400).json({ message: "Image URL required" });
      const image = await storage.createGalleryImage({ imageUrl, title });
      res.status(201).json(image);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete("/api/gallery/:id", async (req, res) => {
    if (!req.session.isAdmin) return res.status(401).json({ message: "Unauthorized" });
    await storage.deleteGalleryImage(Number(req.params.id));
    res.status(204).end();
  });

  // Helper: Generate WhatsApp message URL
  function getWhatsAppUrl(clientName: string, phone: string, serviceName: string, date: string, time: string) {
    const message = `Olá! Fiz o pagamento do sinal do meu agendamento 💅\n\nNome: ${clientName}\nTelefone: ${phone}\nProcedimento: ${serviceName}\nData: ${date}\nHorário: ${time}\n\nSegue o comprovante em anexo 📸`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  // Expose WhatsApp helper (for frontend)
  app.get('/api/whatsapp-url', (req, res) => {
    const { clientName, phone, serviceName, date, time } = req.query;
    const url = getWhatsAppUrl(
      clientName as string,
      phone as string,
      serviceName as string,
      date as string,
      time as string
    );
    res.json({ url });
  });

  // Seed Data
  if (process.env.NODE_ENV !== "production") {
    const services = await storage.getServices();
    if (services.length === 0) {
      await storage.createService({
        name: "Alongamento em Fibra",
        price: "120.00",
        imageUrl: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=800",
        duration: 120
      });
      await storage.createService({
        name: "Banho de Gel",
        price: "85.00",
        imageUrl: "https://images.unsplash.com/photo-1632922267756-9b71242b1592?auto=format&fit=crop&q=80&w=800",
        duration: 90
      });
      await storage.createService({
        name: "Manicure Simples",
        price: "35.00",
        imageUrl: "https://images.unsplash.com/photo-1519014816548-bf5fe059e98b?auto=format&fit=crop&q=80&w=800",
        duration: 45
      });
    }
  }

  return httpServer;
}
