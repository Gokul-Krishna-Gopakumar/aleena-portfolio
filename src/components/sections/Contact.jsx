"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SOCIALS = [
  { label: "Email", href: "mailto:kakashiminatolegends@gmail.com" },
  { label: "Instagram", href: "https://instagram.com/y__s__a__c" },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/Gokul-Krishna-Gopakumar",
  },
];

export default function Contact() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    company: "",
  });
  const [status, setStatus] = useState("idle"); //idle |loading| success |error
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(contentRef.current, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    // Basic client-side check for quick feedback (server still re-validates)
    if (!form.name || !form.email || !form.message) {
      setStatus("error");
      setErrorMsg("Please fill in all fields.");
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Something went wrong.");
        return;
      }

      setStatus("success");
      setForm({ name: "", email: "", message: "", company: "" });
    } catch (err) {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="min-h-screen flex items-center justify-center bg-neutral-950 px-8"
    >
      <div ref={contentRef} className="max-w-2xl w-full">
        <h2 className="text-4xl font-bold mb-4">Contact</h2>
        <p className="text-neutral-400 mb-10">
          Have a project in mind? Reach out directly, or send a message below.
        </p>

        <div className="flex gap-6 mb-12">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="text-neutral-300 hover:text-white underline underline-offset-4"
            >
              {s.label}
            </a>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={handleChange}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <input
            type="text"
            name="name"
            placeholder="Your name"
            value={form.name}
            onChange={handleChange}
            className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-400"
          />
          <input
            type="email"
            name="email"
            placeholder="Your email"
            value={form.email}
            onChange={handleChange}
            className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-400"
          />
          <textarea
            name="message"
            placeholder="Your message"
            rows={5}
            value={form.message}
            onChange={handleChange}
            className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-400"
          />

          <button
            type="submit"
            disabled={status === "loading"}
            className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-neutral-200 disabled:opacity-50 transition"
          >
            {status === "loading" ? "Sending..." : "Send message"}
          </button>

          {status === "success" && (
            <p className="text-green-400 text-sm">Message sent — thank you!</p>
          )}
          {status === "error" && (
            <p className="text-red-400 text-sm">{errorMsg}</p>
          )}
        </form>
      </div>
    </section>
  );
}
