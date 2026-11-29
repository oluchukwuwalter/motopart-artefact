import { z } from "zod";

export const signupSchema = z.object({
  role: z.enum(["BUYER", "VENDOR"], {
    required_error: "Please select whether you are a Buyer or a Vendor",
  }),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
})
// Check if passwords match
.refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export type SignupSchema = z.infer<typeof signupSchema>;