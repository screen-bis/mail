'use server';

import { generateEmail } from '@/ai/flows/generate-email';
import { Resend } from 'resend';

export async function generateEmailAction(prompt: string) {
  if (!prompt) {
    return { success: false, error: 'Prompt cannot be empty.' };
  }
  try {
    const result = await generateEmail({ prompt });
    return { success: true, emailDraft: result.emailDraft };
  } catch (error) {
    console.error('Error generating email:', error);
    return { success: false, error: 'An unexpected error occurred while generating the email. Please try again later.' };
  }
}

export async function sendEmailAction(recipient: string, emailContent: string) {
  if (!recipient || !recipient.includes('@')) {
    return { success: false, error: 'Invalid recipient email address.' };
  }
  if (!emailContent) {
    return { success: false, error: 'Email content cannot be empty.' };
  }
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: 'Resend API key is not configured.' };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { data, error } = await resend.emails.send({
      from: 'MailiaM <onboarding@resend.dev>',
      to: [recipient],
      subject: 'An email from MailiaM',
      text: emailContent,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error: `Failed to send email: ${error.message}` };
    }

    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: 'An unexpected error occurred while sending the email.' };
  }
}
