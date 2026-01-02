import { db } from "./db";
import {
  users, services, appointments, feedbacks, galleryImages,
  type User, type InsertUser,
  type Service, type InsertService,
  type Appointment, type InsertAppointment,
  type Feedback, type InsertFeedback,
  type GalleryImage, type InsertGalleryImage
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Services
  getServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;

  // Appointments
  createAppointment(appt: InsertAppointment): Promise<Appointment>;
  getAppointments(userId?: number): Promise<any[]>; // Returns enriched data
  updateAppointmentStatus(id: number, status: string): Promise<Appointment>;

  // Feedbacks
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbacks(approvedOnly?: boolean): Promise<any[]>;
  approveFeedback(id: number): Promise<Feedback>;
  deleteFeedback(id: number): Promise<void>;

  // Gallery
  getGalleryImages(): Promise<GalleryImage[]>;
  createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage>;
  deleteGalleryImage(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getServices(): Promise<Service[]> {
    return await db.select().from(services).orderBy(services.id);
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db.insert(services).values(insertService).returning();
    return service;
  }

  async updateService(id: number, updates: Partial<InsertService>): Promise<Service> {
    const [updated] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
    return updated;
  }

  async deleteService(id: number): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  async createAppointment(insertAppt: InsertAppointment): Promise<Appointment> {
    const [appt] = await db.insert(appointments).values(insertAppt).returning();
    return appt;
  }

  async getAppointments(userId?: number): Promise<any[]> {
    const query = db.select({
      id: appointments.id,
      date: appointments.date,
      time: appointments.time,
      status: appointments.status,
      totalPrice: appointments.totalPrice,
      depositAmount: appointments.depositAmount,
      serviceName: services.name,
      clientName: users.name,
      clientPhone: users.phone,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .leftJoin(users, eq(appointments.userId, users.id));

    if (userId) {
      // If userId is provided, filter by it (Client view)
      // Note: We need to cast query to any or handle the where clause carefully with joins
      // Simpler to just filter the result or add where clause
      // @ts-ignore
      query.where(eq(appointments.userId, userId));
    }
    
    return await query.orderBy(desc(appointments.date));
  }

  async updateAppointmentStatus(id: number, status: string): Promise<Appointment> {
    const [updated] = await db.update(appointments).set({ status }).where(eq(appointments.id, id)).returning();
    return updated;
  }

  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const [feedback] = await db.insert(feedbacks).values(insertFeedback).returning();
    return feedback;
  }

  async getFeedbacks(approvedOnly: boolean = false): Promise<any[]> {
    let query = db.select({
      id: feedbacks.id,
      message: feedbacks.message,
      approved: feedbacks.approved,
      createdAt: feedbacks.createdAt,
      clientName: users.name,
    })
    .from(feedbacks)
    .leftJoin(users, eq(feedbacks.userId, users.id));

    if (approvedOnly) {
       // @ts-ignore
      query.where(eq(feedbacks.approved, true));
    }

    return await query.orderBy(desc(feedbacks.createdAt));
  }

  async approveFeedback(id: number): Promise<Feedback> {
    const [updated] = await db.update(feedbacks).set({ approved: true }).where(eq(feedbacks.id, id)).returning();
    return updated;
  }

  async deleteFeedback(id: number): Promise<void> {
    await db.delete(feedbacks).where(eq(feedbacks.id, id));
  }

  async getGalleryImages(): Promise<GalleryImage[]> {
    return await db.select().from(galleryImages).orderBy(desc(galleryImages.createdAt));
  }

  async createGalleryImage(insertImage: InsertGalleryImage): Promise<GalleryImage> {
    const [image] = await db.insert(galleryImages).values(insertImage).returning();
    return image;
  }

  async deleteGalleryImage(id: number): Promise<void> {
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
  }
}

export const storage = new DatabaseStorage();
