import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SignupData, LoginData } from "@/types/schema";

const loginSchema = z.object({ email: z.string().email("Invalid email"), password: z.string().min(1, "Password is required") });
const signupSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  role: z.enum(["admin", "business_owner", "event_organizer", "user"]).default("user"),
});

export function AuthModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { toast } = useToast();

  const loginForm = useForm<LoginData>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" }, mode: "onBlur" });
  const signupForm = useForm<SignupData>({ resolver: zodResolver(signupSchema) as any, defaultValues: { email: "", password: "", firstName: "", lastName: "", role: "user" }, mode: "onBlur" });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => { const res = await apiRequest("POST", "/api/auth/login", data); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }); toast({ title: "Welcome back!" }); onOpenChange(false); loginForm.reset(); },
    onError: (error: Error) => { toast({ title: "Login failed", description: error.message || "Invalid email or password", variant: "destructive" }); },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupData) => { const res = await apiRequest("POST", "/api/auth/signup", data); return res.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }); toast({ title: "Account created successfully!" }); onOpenChange(false); signupForm.reset(); },
    onError: (error: Error) => { toast({ title: "Signup failed", description: error.message || "Failed to create account", variant: "destructive" }); },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-auth">
        <DialogHeader>
          <DialogTitle>{mode === "login" ? "Welcome back" : "Create account"}</DialogTitle>
          <DialogDescription>{mode === "login" ? "Sign in to your CBU Navigator account" : "Join CBU Navigator to save favorites and more"}</DialogDescription>
        </DialogHeader>

        {mode === "login" ? (
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
              <FormField control={loginForm.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="text" inputMode="email" autoComplete="email" placeholder="you@cbu.ac.zm" {...field} data-testid="input-email" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={loginForm.control} name="password" render={({ field }) => (
                <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="Your password" {...field} data-testid="input-password" /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" className="w-full" disabled={loginMutation.isPending} data-testid="button-submit-login">
                {loginMutation.isPending ? "Signing in..." : "Sign In"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => setMode("signup")} data-testid="button-switch-to-signup">Sign up</button>
              </p>
            </form>
          </Form>
        ) : (
          <Form {...signupForm}>
            <form onSubmit={signupForm.handleSubmit((data) => signupMutation.mutate(data as SignupData))} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField control={signupForm.control} name="firstName" render={({ field }) => (
                  <FormItem><FormLabel>First Name</FormLabel><FormControl><Input placeholder="First name" {...field} data-testid="input-first-name" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={signupForm.control} name="lastName" render={({ field }) => (
                  <FormItem><FormLabel>Last Name</FormLabel><FormControl><Input placeholder="Last name" {...field} data-testid="input-last-name" /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={signupForm.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="text" inputMode="email" autoComplete="email" placeholder="you@cbu.ac.zm" {...field} data-testid="input-email" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={signupForm.control} name="password" render={({ field }) => (
                <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="Min 6 characters" {...field} data-testid="input-password" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={signupForm.control} name="role" render={({ field }) => (
                <FormItem><FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger data-testid="select-role"><SelectValue placeholder="Select role" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="user">Student / User</SelectItem>
                      <SelectItem value="business_owner">Business Owner</SelectItem>
                      <SelectItem value="event_organizer">Event Organizer</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full" disabled={signupMutation.isPending} data-testid="button-submit-signup">
                {signupMutation.isPending ? "Creating account..." : "Create Account"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => setMode("login")} data-testid="button-switch-to-login">Sign in</button>
              </p>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
