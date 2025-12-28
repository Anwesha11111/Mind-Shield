import { z } from 'zod';
import { insertLinkedAccountSchema, linkedAccounts, posts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  accounts: {
    list: {
      method: 'GET' as const,
      path: '/api/accounts',
      responses: {
        200: z.array(z.custom<typeof linkedAccounts.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/accounts',
      input: insertLinkedAccountSchema.omit({ userId: true }), // UserId from session
      responses: {
        201: z.custom<typeof linkedAccounts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
        method: 'DELETE' as const,
        path: '/api/accounts/:id',
        responses: {
            204: z.void(),
            404: errorSchemas.notFound
        }
    }
  },
  posts: {
    list: {
      method: 'GET' as const,
      path: '/api/posts',
      input: z.object({
          accountId: z.string().optional()
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof posts.$inferSelect>()),
      },
    },
    scan: { // Trigger AI scan
      method: 'POST' as const,
      path: '/api/scan',
      input: z.object({
        accountId: z.number(),
      }),
      responses: {
        200: z.object({ message: z.string(), scannedCount: z.number() }),
        404: errorSchemas.notFound,
      },
    },
    delete: { // "Remove" post
      method: 'DELETE' as const,
      path: '/api/posts/:id',
      responses: {
        200: z.custom<typeof posts.$inferSelect>(), // Return updated post with status 'removed'
        404: errorSchemas.notFound,
      },
    },
  },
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
