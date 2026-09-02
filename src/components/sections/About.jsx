"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from([imageRef.current, textRef.current], {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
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

  return (
    <section
      ref={sectionRef}
      id="about"
      className="min-h-screen flex items-center justify-center bg-neutral-900 px-8"
    >
      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-12 items-center">
        <div
          ref={imageRef}
          className="aspect-4/5 w-full bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-500"
        >
          Placeholder image
        </div>
        <div ref={textRef}>
          <h2 className="text-4xl font-bold mb-6">About</h2>
          <p className="text-neutral-300 leading-relaxed">
            Placeholder bio here. Basically intro and stuff. What motivates you
            and got you here? Angane XD
          </p>
        </div>
      </div>
    </section>
  );
}
