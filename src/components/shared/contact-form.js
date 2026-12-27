"use client";
import { useState } from "react";
import { profile } from "@/data/profile";

export default function ContactForm({ styles }) {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error);
      }
      form.reset();
      setStatus("sent");
    } catch (e) {
      setError(e instanceof TypeError || !e.message ? "Your message didn't send." : e.message);
      setStatus("error");
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <label className={styles.field}>
        <span>Name</span>
        <input name="name" autoComplete="name" maxLength={100} required />
      </label>
      <label className={styles.field}>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" maxLength={200} required />
      </label>
      <label className={styles.field}>
        <span>Message</span>
        <textarea name="message" rows={4} maxLength={5000} required />
      </label>
      <div className="sr-only" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button className={styles.submit} disabled={status === "sending"}>
        {status === "sending" ? "Sending" : "Send message"}
      </button>
      <p className={styles.status} role="status">
        {status === "sent" && "Sent. I'll reply by email."}
        {status === "error" && (
          <>
            {error} You can write to me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.
          </>
        )}
      </p>
    </form>
  );
}
