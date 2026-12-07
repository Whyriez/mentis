"use client";

import { Localized as L, LearnerTerm } from "@/components/ui/localized";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { registerSchema, type RegisterSchemaType } from "../utils/validation";
import { registerAction } from "../actions/auth-actions";

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setIsSubmitting(true);
    setServerError(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append("fullName", data.fullName);
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("confirmPassword", data.confirmPassword);

    try {
      const res = await registerAction(null, formData);
      if (res && !res.success && res.error) {
        setServerError(res.error);
        setIsSubmitting(false);
      } else {
        setSuccessMsg("Account created successfully! Redirecting...");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        setSuccessMsg("Account created successfully! Redirecting...");
        return;
      }
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setServerError(
        msg.includes("fetch failed")
          ? "Gagal terhubung ke server Supabase. Pastikan project Supabase aktif (tidak paused) dan URL di .env.local benar."
          : msg
      );
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1">
        <h1 className="mentis-heading">
          <L id="Buat akun" en="Create an account" />
        </h1>
        <CardDescription className="text-muted-foreground">
          <L id="Mulai latihan hitung mental dan psikotes." en="Start training your mental math and psychometric skills" />
        </CardDescription>
      </CardHeader>
      <CardContent>
        {serverError && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span><LearnerTerm text={serverError ?? ""} /></span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span><LearnerTerm text={successMsg ?? ""} /></span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName"><L id="Nama lengkap" en="Full Name" /></Label>
            <Input
              id="fullName"
              autoComplete="name"
              disabled={isSubmitting}
              {...register("fullName")}
              className={errors.fullName ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.fullName && (
              <p className="text-xs text-destructive"><LearnerTerm text={errors.fullName.message ?? ""} /></p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              disabled={isSubmitting}
              {...register("email")}
              className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.email && (
              <p className="text-xs text-destructive"><LearnerTerm text={errors.email.message ?? ""} /></p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password"><L id="Kata sandi" en="Password" /></Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              disabled={isSubmitting}
              {...register("password")}
              className={errors.password ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.password && (
              <p className="text-xs text-destructive"><LearnerTerm text={errors.password.message ?? ""} /></p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword"><L id="Konfirmasi kata sandi" en="Confirm Password" /></Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              disabled={isSubmitting}
              {...register("confirmPassword")}
              className={
                errors.confirmPassword ? "border-destructive focus-visible:ring-destructive" : ""
              }
            />
            {errors.confirmPassword && (
              <p className="text-xs text-destructive"><LearnerTerm text={errors.confirmPassword.message ?? ""} /></p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full gap-2 font-semibold"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <L id="Membuat akun…" en="Creating account..." />
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <L id="Buat akun" en="Create Account" />
              </>
            )}
          </Button>

          <div className="mt-4 text-center text-xs text-muted-foreground">
            <L id="Sudah punya akun?" en="Already have an account?" />{" "}
            <Link
              href="/login"
              className="font-medium text-primary hover:underline"
            >
              <L id="Masuk" en="Sign in" />
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
