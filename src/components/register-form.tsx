'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Lightbulb } from 'lucide-react';
import { register, getAIHelpForRegistration } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { redirect } from 'next/navigation';

const RegisterSchema = z.object({
  username: z.string().min(3, { message: 'Username must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type RegisterFormValues = z.infer<typeof RegisterSchema>;

export function RegisterForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, string | null>>({});

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const { errors } = form.formState;
  const formValues = form.watch();

  useEffect(() => {
    const errorFields = Object.keys(errors) as (keyof RegisterFormValues)[];
    
    // Clear old suggestions
    const newSuggestions: Record<string, string | null> = {};
    Object.keys(aiSuggestions).forEach(field => {
      if (!errorFields.includes(field as keyof RegisterFormValues)) {
        newSuggestions[field] = null;
      }
    });

    if (errorFields.length === 0 && Object.keys(newSuggestions).length > 0) {
      setAiSuggestions(newSuggestions);
      return;
    }

    errorFields.forEach(async (field) => {
      if (errors[field]?.message && !aiSuggestions[field]) {
        const suggestion = await getAIHelpForRegistration(field, errors[field]!.message!, {
          username: formValues.username,
          email: formValues.email
        });
        newSuggestions[field] = suggestion;
      }
    });

    if(Object.keys(newSuggestions).length > 0) {
      setAiSuggestions(prev => ({ ...prev, ...newSuggestions }));
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errors]);

  async function onSubmit(data: RegisterFormValues) {
    setIsSubmitting(true);
    setAiSuggestions({});
    
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const result = await register(undefined, formData);

    setIsSubmitting(false);

    if (result?.error) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: result.error,
      });
    }

    if(result?.success){
      toast({
        title: 'Registration Successful',
        description: 'Welcome! You are now being redirected.',
      });
      redirect('/dashboard');
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="Your Name" {...field} />
              </FormControl>
              <FormMessage />
              {aiSuggestions.username && <AISuggestion suggestion={aiSuggestions.username} />}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="m@example.com" {...field} />
              </FormControl>
              <FormMessage />
              {aiSuggestions.email && <AISuggestion suggestion={aiSuggestions.email} />}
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
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
              {aiSuggestions.password && <AISuggestion suggestion={aiSuggestions.password} />}
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
        </Button>

        <div className="mt-4 text-center text-sm">
          Already have an account?{' '}
          <Link href="/login" className="underline hover:text-primary transition-colors">
            Sign in
          </Link>
        </div>
      </form>
    </Form>
  );
}

function AISuggestion({ suggestion }: { suggestion: string | null }) {
  if (!suggestion) return null;
  return (
    <Alert className="mt-2 border-primary/50 text-primary">
        <Lightbulb className="h-4 w-4" />
        <AlertTitle className="font-semibold">Suggestion</AlertTitle>
        <AlertDescription>{suggestion}</AlertDescription>
    </Alert>
  )
}
