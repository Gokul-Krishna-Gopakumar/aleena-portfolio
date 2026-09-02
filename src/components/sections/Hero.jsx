"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const NAME = "Loztwingz";

export default function Hero() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const lettersRef = useRef([]);
  const taglineRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      //Entrance animation - plays once on page load

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(lettersRef.current, {
        y: 80,
        opacity: 0,
        duration: 1,
        stagger: 0.04,
      }).from(
        taglineRef.current,
        { y: 20, opacity: 0, duration: 0.8 },
        "-=0.4",
      );

      gsap.to(headingRef.current, {
        scale: 0.85,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="h-screen flex flex-col items-center justify-center bg-neutral-950 overflow-hidden"
    >
      <div ref={headingRef} className="text-center">
        <h1 className="text-6xl md:text-8xl font-bold flex flex-wrap justify-center">
          {NAME.split("").map((char, i) => (
            <span
              key={i}
              ref={(el) => (lettersRef.current[i] = el)}
              className="inline-block"
            >
              {char}
            </span>
          ))}
        </h1>
        <p
          ref={taglineRef}
          className="mt-4 text-lg md:text-xl text-neutral-400 tracking-wide"
        >
          Photography &amp; Videography
        </p>
      </div>
    </section>
  );
}
