import * as yup from "yup";

export const createCargoSchema = yup.object({
  // Tracking number is auto-generated if left blank.
  // Empty strings are transformed to `undefined` so the format rules
  // (min 4, regex) are only evaluated when the user actually typed
  // something. Clearing the field won't show a validation error.
  trackingNumber: yup
    .string()
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .trim()
    .min(4, "Tracking number must be at least 4 characters")
    .max(50, "Tracking number must be at most 50 characters")
    .matches(/^[A-Za-z0-9-]+$/, "Only letters, numbers, and hyphens allowed")
    .notRequired(),
  title: yup.string().trim().min(2).max(200).required("Title is required"),
  description: yup.string().trim().max(2000).notRequired(),
  weight: yup
    .number()
    .typeError("Weight must be a number")
    .positive("Weight must be a positive number")
    .max(100000, "Weight is too large")
    .notRequired()
    .transform((value) => (isNaN(value) ? undefined : value)),
  price: yup
    .number()
    .typeError("Price must be a number")
    .positive("Price must be a positive number")
    .max(100000000, "Price is too large")
    .notRequired()
    .transform((value) => (isNaN(value) ? undefined : value)),
  senderName: yup.string().trim().min(2).max(100).required("Sender name is required"),
  senderEmail: yup
    .string()
    .trim()
    .email("Sender email must be a valid email")
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  senderContact: yup
    .string()
    .trim()
    .max(100)
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  receiverName: yup.string().trim().min(2).max(100).required("Receiver name is required"),
  receiverEmail: yup
    .string()
    .trim()
    .email("Must be a valid email")
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  receiverContact: yup
    .string()
    .trim()
    .max(100)
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  origin: yup.string().trim().min(2).max(200).required("Origin is required"),
  destination: yup.string().trim().min(2).max(200).required("Destination is required"),
  entryDate: yup
    .date()
    .max(new Date(), "Entry date cannot be in the future")
    .notRequired()
    .transform((v) => (isNaN(v) ? undefined : v)),
  customerId: yup.string().notRequired(),
});

export const updateCargoSchema = yup.object({
  title: yup.string().trim().min(2).max(200).notRequired(),
  description: yup.string().trim().max(2000).notRequired(),
  weight: yup
    .number()
    .typeError("Weight must be a number")
    .positive("Weight must be a positive number")
    .max(100000)
    .notRequired()
    .transform((value) => (isNaN(value) ? undefined : value)),
  price: yup
    .number()
    .typeError("Price must be a number")
    .positive("Price must be a positive number")
    .max(100000000)
    .notRequired()
    .transform((value) => (isNaN(value) ? undefined : value)),
  senderName: yup.string().trim().min(2).max(100).notRequired(),
  senderEmail: yup
    .string()
    .trim()
    .email()
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  senderContact: yup
    .string()
    .trim()
    .max(100)
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  receiverName: yup.string().trim().min(2).max(100).notRequired(),
  receiverEmail: yup
    .string()
    .trim()
    .email()
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  receiverContact: yup
    .string()
    .trim()
    .max(100)
    .transform((v) => (typeof v === "string" && v.trim() === "" ? undefined : v))
    .notRequired(),
  origin: yup.string().trim().min(2).max(200).notRequired(),
  destination: yup.string().trim().min(2).max(200).notRequired(),
  entryDate: yup
    .date()
    .max(new Date(), "Entry date cannot be in the future")
    .notRequired()
    .transform((v) => (isNaN(v) ? undefined : v)),
  customerId: yup.string().notRequired(),
});

export const statusUpdateSchema = yup.object({
  status: yup
    .string()
    .oneOf(
      ["PENDING", "PICKED_UP", "IN_TRANSIT", "ARRIVED_AT_HUB", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
      "Invalid status"
    )
    .required("Status is required"),
  note: yup.string().trim().max(2000).notRequired(),
  latitude: yup.number().min(-90).max(90).notRequired().transform((v) => (isNaN(v) ? undefined : v)),
  longitude: yup.number().min(-180).max(180).notRequired().transform((v) => (isNaN(v) ? undefined : v)),
  locationText: yup.string().trim().max(255).notRequired(),
});

export type CreateCargoInput = yup.InferType<typeof createCargoSchema>;
export type UpdateCargoInput = yup.InferType<typeof updateCargoSchema>;
export type StatusUpdateInput = yup.InferType<typeof statusUpdateSchema>;
