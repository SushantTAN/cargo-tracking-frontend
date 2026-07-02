import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup.string().trim().email("Must be a valid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

export const registerCustomerSchema = yup.object({
  name: yup.string().trim().min(2, "Name must be at least 2 characters").max(100).required("Name is required"),
  email: yup.string().trim().email("Must be a valid email").required("Email is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/, "Password must contain at least one letter and one number")
    .required("Password is required"),
});

export const trackCargoSchema = yup.object({
  trackingNumber: yup
    .string()
    .trim()
    .min(4, "Tracking number must be at least 4 characters")
    .max(50)
    .required("Tracking number is required"),
});

export type LoginInput = yup.InferType<typeof loginSchema>;
export type RegisterCustomerInput = yup.InferType<typeof registerCustomerSchema>;
export type TrackCargoInput = yup.InferType<typeof trackCargoSchema>;
