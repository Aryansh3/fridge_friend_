'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Bot, Sparkles, Lightbulb } from 'lucide-react';
import { getHealthAndDietAdvice } from '@/ai/flows/health-and-diet-advice';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  userPreferences: z.string().min(10, {
    message: 'Please describe your preferences in a bit more detail.',
  }),
});

type HealthHubClientProps = {
  foodItems: string;
};

export function HealthHubClient({ foodItems }: HealthHubClientProps) {
  const [advice, setAdvice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userPreferences: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAdvice(null);
    try {
      const result = await getHealthAndDietAdvice({
        foodItems,
        userPreferences: values.userPreferences,
      });
      setAdvice(result.advice);
    } catch (error) {
      console.error('Error fetching health advice:', error);
      setAdvice('Sorry, I was unable to get advice at this time. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-1">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot /> AI Nutritionist
                </CardTitle>
                <CardDescription>
                  Get personalized health and diet advice based on your
                  fridge&apos;s contents and your preferences.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="userPreferences"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Preferences</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., I'm vegetarian, allergic to nuts, and trying to lose weight."
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    'Getting Advice...'
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" /> Get Advice
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
      <div className="md:col-span-2">
        <Card className="min-h-[360px]">
          <CardHeader>
            <CardTitle>Your Personalized Advice</CardTitle>
            <CardDescription>
              Here are some tips from your AI Nutritionist.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : advice ? (
              <p className="whitespace-pre-wrap leading-relaxed">{advice}</p>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                <Lightbulb className="h-10 w-10 mb-4" />
                <p>Your health advice will appear here.</p>
                <p className="text-sm">
                  Fill out your preferences and let our AI help you out!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
