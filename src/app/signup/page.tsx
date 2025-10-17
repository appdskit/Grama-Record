
"use client";

import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth, useFirestore } from "@/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { mainDivisions } from "@/lib/divisions-data";

const adminEmail = "aswesumakalmunai@gmail.com";
const adminPassword = "Aswasume@1";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  mobile: z.string().optional(),
  mainDivision: z.string().optional(),
  gnDivision: z.string().optional(),
}).refine((data) => {
    if (data.email !== adminEmail) {
        return /^\d{10}$/.test(data.mobile || "");
    }
    return true;
}, {
    message: "Mobile number must be 10 digits.",
    path: ["mobile"],
}).refine((data) => {
    if (data.email !== adminEmail) {
        return !!data.mainDivision;
    }
    return true;
}, {
    message: "Please select a main division.",
    path: ["mainDivision"],
}).refine((data) => {
    if (data.email !== adminEmail) {
        return !!data.gnDivision;
    }
    return true;
}, {
    message: "Please select a GN division.",
    path: ["gnDivision"],
});


export default function SignupPage() {
  const { t } = useLanguage();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      mobile: "",
      mainDivision: "",
      gnDivision: "",
    },
  });

  const selectedMainDivision = form.watch("mainDivision");
  const emailValue = form.watch("email");
  const isAdminSignup = emailValue === adminEmail;

  const gnDivisions = useMemo(() => {
    if (isAdminSignup) return [];
    const mainDivision = mainDivisions.find(d => d.id === selectedMainDivision);
    return mainDivision ? mainDivision.gnDivisions : [];
  }, [selectedMainDivision, isAdminSignup]);
  
  useEffect(() => {
    if (isAdminSignup) {
      form.setValue("password", adminPassword, { shouldValidate: true });
      form.setValue("name", "Aswesume Admin", { shouldValidate: true });
    }
  }, [isAdminSignup, form]);

  const onSubmit = async (values: z.infer<typeof signupSchema>) => {
    setIsLoading(true);
    try {
      const password = isAdminSignup ? adminPassword : values.password;
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, password);
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: values.name,
      });

      if (!isAdminSignup) {
        const officerData = {
          id: user.uid,
          name: values.name,
          email: values.email,
          mobile: values.mobile,
          mainDivisionId: values.mainDivision,
          gnDivisionId: values.gnDivision,
        };
        await setDoc(doc(firestore, "officers", user.uid), officerData);
      }

      toast({
        title: "Signup Successful",
        description: `Account for ${values.email} has been created. Please log in.`,
      });
      router.push("/login");

    } catch (error: any) {
        let errorMessage = error.message;
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'This email is already registered. Please log in instead.';
        }
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 py-12">
      <Card className="w-full max-w-2xl mx-4">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">GN Officer Registration</CardTitle>
          <CardDescription>Create your account to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder={isAdminSignup ? 'Aswesume Admin' : 'Your full name'} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {!isAdminSignup && (
                  <>
                    <FormField
                      control={form.control}
                      name="mobile"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mobile Number</FormLabel>
                          <FormControl>
                            <Input placeholder="07XXXXXXXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="mainDivision"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Main Division</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select main division" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {mainDivisions.map(div => (
                                <SelectItem key={div.id} value={div.id}>{div.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gnDivision"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>GN Division</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!selectedMainDivision}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select GN division" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {gnDivisions.map(div => (
                                <SelectItem key={div.id} value={div.id}>{div.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {isAdminSignup && (
                   <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admin Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} readOnly />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
