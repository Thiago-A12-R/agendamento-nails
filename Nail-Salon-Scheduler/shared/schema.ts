import { pgTable, text, serial, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url").notNull(), // URL for procedure photo
  modelUrl: text("model_url"), // Optional URL for model photo
  duration: integer("duration").default(60), // in minutes
  active: boolean("active").default(true),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(), // WhatsApp
  role: text("role").default("client"), // 'client' or 'admin'
  createdAt: timestamp("created_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Link to users table? We might just store client details if loosely coupled, but better to link.
  serviceId: integer("service_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  time: text("time").notNull(), // HH:MM
  status: text("status").default("pending"), // pending, confirmed, cancelled
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  depositAmount: decimal("deposit_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const feedbacks = pgTable("feedbacks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  message: text("message").notNull(),
  approved: boolean("approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  title: text("title"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
// (Implied via IDs for now to keep it simple for the lite mode)

// === BASE SCHEMAS ===
export const insertServiceSchema = createInsertSchema(services)
  .omit({ id: true })
  .extend({
    price: z.coerce.string(),
  });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertAppointmentSchema = createInsertSchema(appointments)
  .omit({ id: true, createdAt: true, status: true })
  .extend({
    userId: z.coerce.number(),
    serviceId: z.coerce.number(),
    totalPrice: z.coerce.string(),
    depositAmount: z.coerce.string(),
  });
export const insertFeedbackSchema = createInsertSchema(feedbacks)
  .omit({ id: true, createdAt: true, approved: true })
  .extend({
    userId: z.coerce.number(),
  });
export const insertGalleryImageSchema = createInsertSchema(galleryImages).omit({ id: true, createdAt: true });

// === TYPES ===
export type Service = typeof services.$inferSelect;
export type User = typeof users.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Feedback = typeof feedbacks.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;

export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;

// Request Types
export type LoginClientRequest = { name: string; phone: string };
export type LoginAdminRequest = { email: string; password: string };

// Extended types for responses
export type AppointmentWithDetails = Appointment & {
  serviceName: string;
  clientName: string;
  clientPhone: string;
};

export type FeedbackWithClient = Feedback & {
  clientName: string;
};
