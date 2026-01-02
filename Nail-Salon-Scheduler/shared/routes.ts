import { z } from 'zod';
import { 
  insertServiceSchema, 
  insertAppointmentSchema, 
  insertFeedbackSchema,
  services,
  appointments,
  feedbacks,
  users
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  upload: {
    image: {
      method: 'POST' as const,
      path: '/api/upload/image',
      input: z.object({
        file: z.string(), // base64 encoded or data URL
        filename: z.string().optional(),
      }),
      responses: {
        201: z.object({
          id: z.string(),
          url: z.string(),
          filename: z.string(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  auth: {
    loginClient: {
      method: 'POST' as const,
      path: '/api/auth/login/client',
      input: z.object({
        name: z.string().min(1),
        phone: z.string().min(1),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    loginAdmin: {
      method: 'POST' as const,
      path: '/api/auth/login/admin',
      input: z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }),
      responses: {
        200: z.object({ message: z.string(), user: z.custom<typeof users.$inferSelect>() }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.custom<typeof users.$inferSelect | null>(),
      },
    }
  },
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/services',
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/services',
      input: insertServiceSchema,
      responses: {
        201: z.custom<typeof services.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/services/:id',
      input: insertServiceSchema.partial(),
      responses: {
        200: z.custom<typeof services.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/services/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  appointments: {
    create: {
      method: 'POST' as const,
      path: '/api/appointments',
      input: insertAppointmentSchema.extend({
        userId: z.number().optional(), // Can be inferred from session
      }),
      responses: {
        201: z.custom<typeof appointments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/appointments',
      responses: {
        200: z.array(z.custom<any>()), // AppointmentWithDetails
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/appointments/:id/status',
      input: z.object({ status: z.enum(['confirmed', 'cancelled']) }),
      responses: {
        200: z.custom<typeof appointments.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  },
  feedbacks: {
    create: {
      method: 'POST' as const,
      path: '/api/feedbacks',
      input: insertFeedbackSchema.extend({
        userId: z.number().optional(), // Inferred from session
      }),
      responses: {
        201: z.custom<typeof feedbacks.$inferSelect>(),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/feedbacks',
      responses: {
        200: z.array(z.custom<any>()), // FeedbackWithClient
      },
    },
    approve: {
      method: 'PATCH' as const,
      path: '/api/feedbacks/:id/approve',
      responses: {
        200: z.custom<typeof feedbacks.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/feedbacks/:id',
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
