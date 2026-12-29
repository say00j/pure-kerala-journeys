import { z } from 'zod';

const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid identifier').max(80);

const contact = {
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, 'Enter a valid phone number').optional().or(z.literal('')),
  website: z.string().max(200).optional(), // honeypot: real users leave it empty
};

export const enquirySchema = z.object({
  ...contact,
  packageSlug: slug.optional().or(z.literal('')),
  travelers: z.coerce.number().int().min(1, 'At least 1 traveller').max(30).default(1),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters)').max(2000),
});

export const bookingSchema = z.object({
  ...contact,
  packageSlug: slug,
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Choose a departure date'),
  travelers: z.coerce.number().int().min(1, 'At least 1 traveller').max(20, 'For groups over 20, send an enquiry'),
  notes: z.string().trim().max(1000).optional(),
});

export const listQuery = z.object({
  destination: slug.optional(),
  region: z.enum(['Central Kerala', 'High Ranges', 'South Kerala', 'North Malabar']).optional(),
  category: z.string().trim().max(40).optional(),
  q: z.string().trim().max(60).optional(),
  duration: z.enum(['short', 'medium', 'long']).optional(),
  sort: z.enum(['featured', 'price-asc', 'price-desc', 'duration']).default('featured'),
  featured: z.enum(['true']).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const slugParam = slug;
export const statusBody = (values) => z.object({ status: z.enum(values) });
