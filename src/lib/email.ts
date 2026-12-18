import nodemailer from "nodemailer"

import { contactEmail } from "@/config/site"

/**
 * Zoho's SMTP server. Zoho runs one per data centre: smtp.zoho.com for
 * accounts on zoho.com, smtp.zoho.eu, smtp.zoho.in, smtp.zoho.com.au, …
 * Set ZOHO_SMTP_HOST when the account lives elsewhere.
 */
const defaultHost = "smtp.zoho.com"

/**
 * Emails the contact inbox through Zoho Mail's SMTP server, signed in as
 * ZOHO_SMTP_USER (the mailbox itself, e.g. info@qimm-tech.com) with
 * ZOHO_SMTP_PASSWORD (an app-specific password). Zoho only sends from the
 * signed-in mailbox, so the email comes from it; replying answers `replyTo`,
 * the visitor. Returns whether Zoho took the email, and logs why not under
 * `form`.
 */
export async function emailContactInbox({
  form,
  subject,
  text,
  replyTo,
}: {
  form: string
  subject: string
  text: string
  replyTo: string
}): Promise<boolean> {
  const user = process.env.ZOHO_SMTP_USER
  const pass = process.env.ZOHO_SMTP_PASSWORD
  if (!user || !pass) {
    console.error(`${form}: ZOHO_SMTP_USER or ZOHO_SMTP_PASSWORD is not set`)
    return false
  }

  const transport = nodemailer.createTransport({
    host: process.env.ZOHO_SMTP_HOST || defaultHost,
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  })

  try {
    await transport.sendMail({
      from: { name: "Qimam Website", address: user },
      to: contactEmail,
      replyTo,
      subject,
      text,
    })
  } catch (error) {
    console.error(`${form}: Zoho did not send the email`, error)
    return false
  } finally {
    transport.close()
  }

  return true
}
