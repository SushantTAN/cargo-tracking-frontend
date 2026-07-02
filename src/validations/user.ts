import * as yup from "yup";

export const createUserSchema = yup.object({
  name: yup.string().trim().min(2).max(100).required("Name is required"),
  email: yup.string().trim().email().required("Email is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/, "Password must contain at least one letter and one number")
    .required("Password is required"),
  contact: yup
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .test("contact-required", "Contact is required for staff and customer users", function (value) {
      const role = this.parent.role;
      if ((role === "STAFF" || role === "CUSTOMER") && !value) return false;
      return true;
    })
    .notRequired(),
  role: yup.string().oneOf(["ADMIN", "STAFF", "CUSTOMER"]).required("Role is required"),
  isActive: yup.boolean().default(true),
  permissionIds: yup.array().of(yup.string()).notRequired(),
});

export const updateUserSchema = yup.object({
  name: yup.string().trim().min(2).max(100).notRequired(),
  email: yup.string().trim().email().notRequired(),
  contact: yup
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .test("contact-required", "Contact is required for staff and customer users", function (value) {
      const role = this.parent.role;
      if ((role === "STAFF" || role === "CUSTOMER") && !value) return false;
      return true;
    })
    .notRequired(),
  role: yup.string().oneOf(["ADMIN", "STAFF", "CUSTOMER"]).notRequired(),
  isActive: yup.boolean().notRequired(),
});

export type CreateUserInput = yup.InferType<typeof createUserSchema>;
export type UpdateUserInput = yup.InferType<typeof updateUserSchema>;
