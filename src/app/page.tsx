"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Mail, Send, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { generateEmailAction, sendEmailAction } from "./actions";

const formSchema = z.object({
  recipient: z.string({ required_error: "Recipient email is required." }).email({ message: "Please enter a valid email address." }),
  prompt: z.string({ required_error: "A prompt is required." }).min(10, { message: "Prompt must be at least 10 characters." }),
  emailBody: z.string(),
});

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipient: "",
      prompt: "",
      emailBody: "",
    },
    mode: "onBlur"
  });

  const handleGenerateEmail = async () => {
    const promptIsValid = await form.trigger("prompt");
    if (!promptIsValid) return;

    setIsGenerating(true);
    const prompt = form.getValues("prompt");

    try {
      const result = await generateEmailAction(prompt);
      if (result.success && result.emailDraft) {
        form.setValue("emailBody", result.emailDraft, { shouldValidate: true });
        toast({
          title: "Email Generated",
          description: "The AI has drafted an email for you to review and edit.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: result.error || "Could not generate email. Please try again.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred during generation.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (!data.emailBody) {
      toast({
        variant: "destructive",
        title: "Cannot Send",
        description: "The email body is empty. Please generate or write an email first.",
      });
      form.setError("emailBody", { type: "manual", message: "Email body cannot be empty." });
      return;
    }

    setIsSending(true);
    try {
      const result = await sendEmailAction(data.recipient, data.emailBody);
      if (result.success) {
        toast({
          title: "Email Sent!",
          description: `Your email has been successfully sent to ${data.recipient}.`,
        });
        form.reset();
      } else {
        toast({
          variant: "destructive",
          title: "Failed to Send",
          description: result.error || "An unknown error occurred.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred while sending.",
      });
    } finally {
      setIsSending(false);
    }
  };
  
  const emailBodyValue = form.watch("emailBody");

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 font-body">
      <Card className="w-full max-w-2xl shadow-xl rounded-2xl">
        <CardHeader className="text-center p-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
                <Mail className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl font-headline">MailiaM</CardTitle>
            <CardDescription className="text-muted-foreground pt-1">Your AI-powered email assistant</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6 px-6 pb-6">
              <FormField
                control={form.control}
                name="recipient"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipient</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} disabled={isGenerating || isSending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Prompt</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Write a follow-up email to a potential client I met at the conference..."
                        className="resize-none"
                        {...field}
                        disabled={isGenerating || isSending}
                        rows={4}
                      />
                    </FormControl>
                    <FormDescription>
                      Describe the email you want the AI to write. Be as specific as possible.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="button" onClick={handleGenerateEmail} disabled={isGenerating || isSending} className="w-full">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    Generate Email
                  </>
                )}
              </Button>
              
              <FormField
                control={form.control}
                name="emailBody"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Editor</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="AI-generated email will appear here. You can edit it before sending."
                        className="min-h-[250px] text-base font-sans"
                        {...field}
                        disabled={isSending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="bg-muted/50 px-6 py-4 rounded-b-2xl border-t">
              <Button type="submit" disabled={isSending || isGenerating || !emailBodyValue} className="w-full">
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Email
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </main>
  );
}
