import { z } from "zod";

// Phone validation pattern for Indian phone numbers (+91 or 10-digit formats)
export const phoneSchema = z
  .string()
  .min(10, { message: "Phone number must be at least 10 digits" })
  .max(15, { message: "Phone number is too long" })
  .regex(/^[+]?[0-9\s-]{10,15}$/, {
    message: "Please enter a valid phone number (e.g. +91 9234233892)",
  });

// Quick Enquiry Form Schema
export const quickEnquirySchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  phone: phoneSchema,
  city: z.string().min(2, { message: "City must be at least 2 characters" }),
  message: z.string().optional(),
});

// Get Quote Form - Step 1: Personal / Company Info
export const quoteStep1Schema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  phone: phoneSchema,
  whatsapp: phoneSchema.optional().or(z.literal("")),
  email: z.string().email({ message: "Invalid email address" }).optional().or(z.literal("")),
  company: z.string().optional(),
  designation: z.string().optional(),
});

// Get Quote Form - Step 2: Product Selection
export const quoteStep2Schema = z.object({
  category: z.string().min(1, { message: "Please select a product category" }),
  productType: z.string().min(1, { message: "Please select a product type" }),
  colourPreference: z.string().optional(),
  quantity: z
    .number({ message: "Quantity must be a number" })
    .min(1, { message: "Quantity must be at least 1" })
    .default(1),
  catalogueRequired: z.boolean().default(false),
});

// Get Quote Form - Step 3: Project Details
export const quoteStep3Schema = z.object({
  projectType: z.enum([
    "residential",
    "commercial",
    "institutional",
    "builder",
    "contractor",
    "dealer",
    "other",
  ]),
  projectName: z.string().optional(),
  city: z.string().min(2, { message: "City must be at least 2 characters" }),
  district: z.string().optional(),
  state: z.string().min(2, { message: "State must be at least 2 characters" }).default("Bihar"),
  pinCode: z.string().min(6, { message: "PIN code must be exactly 6 digits" }).max(6),
  expectedTimeline: z.string().optional(),
  message: z.string().optional(),
});

// Full Quote Form Schema for final submission
export const fullQuoteSchema = quoteStep1Schema
  .merge(quoteStep2Schema)
  .merge(quoteStep3Schema);

// Contact Form Schema
export const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email" }).optional().or(z.literal("")),
  phone: phoneSchema,
  subject: z.string().min(3, { message: "Subject must be at least 3 characters" }),
  message: z.string().min(10, { message: "Message must be at least 10 characters" }),
});

// Catalogue Download Form Schema
export const catalogueDownloadSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  phone: phoneSchema,
  email: z.string().email({ message: "Please enter a valid email" }).optional().or(z.literal("")),
  city: z.string().min(2, { message: "City must be at least 2 characters" }),
});

// Testimonial Submission Schema
export const testimonialSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  company: z.string().optional(),
  city: z.string().min(2, { message: "City must be at least 2 characters" }),
  rating: z
    .number()
    .min(1, { message: "Rating must be at least 1" })
    .max(5, { message: "Rating cannot exceed 5" }),
  message: z.string().min(10, { message: "Review must be at least 10 characters" }),
  photoUrl: z.string().optional(),
});

// Dealer Enquiry Form Schema
export const dealerEnquirySchema = z.object({
  company: z.string().min(3, { message: "Company name must be at least 3 characters" }),
  gst: z.string().optional(),
  contactPerson: z.string().min(2, { message: "Contact person name must be at least 2 characters" }),
  phone: phoneSchema,
  location: z.string().min(2, { message: "Location/City must be at least 2 characters" }),
  monthlyVolume: z.string().optional(),
  message: z.string().optional(),
});

export type QuickEnquiryInput = z.infer<typeof quickEnquirySchema>;
export type QuoteStep1Input = z.infer<typeof quoteStep1Schema>;
export type QuoteStep2Input = z.infer<typeof quoteStep2Schema>;
export type QuoteStep3Input = z.infer<typeof quoteStep3Schema>;
export type FullQuoteInput = z.infer<typeof fullQuoteSchema>;
export type ContactFormInput = z.infer<typeof contactFormSchema>;
export type CatalogueDownloadInput = z.infer<typeof catalogueDownloadSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export type DealerEnquiryInput = z.infer<typeof dealerEnquirySchema>;
