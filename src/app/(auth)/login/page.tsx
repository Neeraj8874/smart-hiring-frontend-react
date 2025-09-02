"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, apiFetchRaw, setAccessToken } from "@/lib/api";
import { Button, TextField, Typography, Stack, Box, Alert, Paper, Link as MuiLink } from "@mui/material";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginValues = z.infer<typeof LoginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = useMemo(() => {
    const url = searchParams?.get("redirectUrl");
    // Only allow relative path redirects for safety
    if (url && url.startsWith("/")) return url;
    return "/dashboard";
  }, [searchParams]);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  // ✅ Handle redirect from Azure callback (token in hash)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash) {
        const token = new URLSearchParams(hash.replace("#", "?")).get("token");
        if (token) {
          setAccessToken(token);
          router.push("/dashboard");
        }
      }
    }
  }, [router]);

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      // Use raw fetch to support backends that set httpOnly cookie and/or return varied JSON shapes
      const response = await apiFetchRaw("/api/auth/login", {
        method: "POST",
        body: values,
        withCredentials: true,
      });
      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const json = isJson ? await response.json().catch(() => undefined) : undefined;

      // Accept common token shapes
      const token = json?.token || json?.accessToken || json?.data?.token || null;

      if (token) {
        setAccessToken(token);
        // Optionally mirror token in non-HTTPOnly cookie for client routing compatibility
        document.cookie = `vrize_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}`;

        // Trigger a custom event to notify user context about token change
        window.dispatchEvent(new CustomEvent('tokenChanged', { detail: { token } }));
      } else if (!response.ok) {
        throw new Error("Invalid login response");
      }
      router.replace(redirectUrl);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Login failed";
      setError(message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        bgcolor: "background.default",
      }}
    >
      <Paper elevation={4} sx={{ p: 4, width: "100%", maxWidth: 420 }}>
        <Stack spacing={1} alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={700}>Vrize Smart Hiring</Typography>
          <Typography variant="body2" color="text.secondary">AI-Powered Recruitment Platform</Typography>
        </Stack>

        <Typography variant="h6" fontWeight={600} gutterBottom>
          Welcome back
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Sign in to your account to continue
        </Typography>

        <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={2}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            label="Email"
            type="email"
            fullWidth
            {...register("email")}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            {...register("password")}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          <Button type="submit" variant="contained" disabled={isSubmitting} fullWidth>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>

          <Box textAlign="right">
            <MuiLink component={Link} href="/forgot-password" underline="hover">
              Forgot your password?
            </MuiLink>
          </Box>
        </Stack>

        <Button
          sx={{ mt: 2 }}
          variant="outlined"
          fullWidth
          onClick={() => {
            const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
            window.location.href = `${base}/api/auth/azure/login?redirectUrl=${window.location.origin}/jobs`;
          }}
        >
          Sign in with Microsoft
        </Button>
      </Paper>
    </Box>
  );
}


