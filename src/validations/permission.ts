import * as yup from "yup";

export const createPermissionSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2)
    .max(100)
    .matches(/^[a-z]+:[a-z_]+$/, "Format: resource:action (lowercase)")
    .required("Name is required"),
  description: yup.string().trim().max(255).notRequired(),
});

export type CreatePermissionInput = yup.InferType<typeof createPermissionSchema>;
