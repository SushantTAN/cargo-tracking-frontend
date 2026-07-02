"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/common/FormInput";
import { loginSchema, LoginInput } from "@/validations/auth";
import { useLogin, getApiErrorMessage, getValidationErrors } from "@/api/auth";
import { getHomePathForRole } from "@/lib/auth";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Package, ArrowLeft } from "lucide-react";
import { useToast } from "@/components/ui/toaster";

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, setError } = useForm<LoginInput>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin();

  const onSubmit = async (data: LoginInput) => {
    setServerError(null);
    try {
      const result = await loginMutation.mutateAsync(data);
      toast("success", "Logged in successfully");
      router.push(getHomePathForRole(result.user.role));
    } catch (error: any) {
      const validationErrors = getValidationErrors(error);
      Object.entries(validationErrors).forEach(([field, msgs]) => {
        setError(field as keyof LoginInput, { message: (msgs as string[])[0] });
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
            <CardTitle className="text-2xl">Sign In</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="login-form">
              {serverError && <ErrorMessage message={serverError} />}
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
                placeholder="Enter your password"
                autoComplete="current-password"
                {...register("password")}
                error={errors.password}
              />
              <Button type="submit" className="w-full" disabled={loginMutation.isPending} data-testid="login-submit">
                {loginMutation.isPending ? <LoadingSpinner /> : "Sign In"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm space-y-2">
              <p className="text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="text-primary hover:underline font-medium">
                  Register as Customer
                </Link>
              </p>
              <p className="text-muted-foreground">
                Or{" "}
                <Link href="/track" className="text-primary hover:underline font-medium">
                  Track a shipment
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
