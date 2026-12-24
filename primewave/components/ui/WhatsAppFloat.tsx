"use client";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { site } from "@/lib/site";

export function WhatsAppFloat() {
  const reduce = useReducedMotion();
  const href = site.contact.whatsapp;
  if (!href) return null;
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with PrimeWave on WhatsApp"
      initial={reduce ? false : { scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 1.2 }}
      whileHover={reduce ? undefined : { scale: 1.08 }}
      className="fixed bottom-5 right-5 z-[90] grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lift focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40 md:bottom-7 md:right-7"
    >
      <MessageCircle className="h-7 w-7" aria-hidden />
    </motion.a>
  );
}
