"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { registerCustomerSchema, RegisterCustomerInput } from "@/validations/auth";
import { useRegisterCustomer, getApiErrorMessage, getValidationErrors } from "@/api/auth";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Package, ArrowLeft } from "lucide-react";
import { useToast } from "@/components/ui/toaster";

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, setError } = useForm<RegisterCustomerInput>({
    resolver: yupResolver(registerCustomerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const registerMutation = useRegisterCustomer();

  const onSubmit = async (data: RegisterCustomerInput) => {
    setServerError(null);
    try {
      const result = await registerMutation.mutateAsync(data);
      toast("success", "Account created successfully");
      router.push("/customer");
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof RegisterCustomerInput, { message: (msgs as string[])[0] });
      });
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-center">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
        <Card>
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-2">
              <Package className="h-10 w-10" />
            </div>
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>Register as a customer to track your shipments</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="register-form">
              {serverError && <ErrorMessage message={serverError} />}
              <FormInput
                label="Full Name"
                placeholder="John Doe"
                autoComplete="name"
                {...register("name")}
                error={errors.name}
              />
              <FormInput
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
                error={errors.email}
              />
              <FormInput
                label="Password"
                type="password"
                placeholder="Min 8 chars with letter and number"
                autoComplete="new-password"
                {...register("password")}
                error={errors.password}
                helperText="At least 8 characters with at least one letter and one number"
              />
              <Button type="submit" className="w-full" disabled={registerMutation.isPending} data-testid="register-submit">
                {registerMutation.isPending ? <LoadingSpinner /> : "Create Account"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="text-primary hover:underline font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
