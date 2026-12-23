"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

const CURIO_HERO_LINES = [
  "Let's explore together!",
  "Ooh, pick a topic or jump in!",
  "Ready for a fresh idea?",
];

export function CurioHeroCompanion() {
  const uid = useId().replace(/:/g, "");
  const [lineIdx, setLineIdx] = useState(0);
  const [hopping, setHopping] = useState(false);
  const hopTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hopTimerRef.current !== null) {
        window.clearTimeout(hopTimerRef.current);
      }
    };
  }, []);

  const furId = `ch-fur-${uid}`;
  const darkId = `ch-dark-${uid}`;

  const handleTap = () => {
    setLineIdx((prev) => (prev + 1) % CURIO_HERO_LINES.length);
    setHopping(true);
    if (hopTimerRef.current !== null) {
      window.clearTimeout(hopTimerRef.current);
    }
    hopTimerRef.current = window.setTimeout(() => setHopping(false), 650);
  };

  return (
    <div className="relative flex flex-col items-center justify-end select-none">
      {/* Playful hand-drawn speech bubble */}
      <button
        type="button"
        onClick={handleTap}
        aria-label="Hear a friendly greeting from Curio"
        className="group relative mb-1 self-end mr-2 sm:mr-4 rounded-[18px] border border-[#8875B9]/35 bg-[#FFFDF9] px-4 py-2 text-left shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8875B9] focus:outline-none"
      >
        <span className="block font-editorial text-sm font-semibold text-[#292735]">
          {CURIO_HERO_LINES[lineIdx]}
        </span>
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-7 h-3 w-3 rotate-45 border-b border-r border-[#8875B9]/35 bg-[#FFFDF9]"
        />
      </button>

      {/* Interactive Curio Reading on Stacked Pastel Books */}
      <button
        type="button"
        onClick={handleTap}
        aria-label="Curio the panda reading on a stack of books"
        className={`relative cursor-pointer focus:outline-none transition-transform duration-200 hover:scale-[1.02] ${
          hopping ? "animate-curio-cheer" : "animate-float-slow"
        }`}
      >
        <svg
          viewBox="0 0 280 265"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-[235px] sm:w-[265px] lg:w-[275px] overflow-visible drop-shadow-[0_12px_24px_rgba(41,39,53,0.08)]"
        >
          <defs>
            <radialGradient id={furId} cx="45%" cy="35%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#FFFBF4" />
              <stop offset="100%" stopColor="#EDE5D8" />
            </radialGradient>
            <radialGradient id={darkId} cx="38%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#524D63" />
              <stop offset="68%" stopColor="#3B3749" />
              <stop offset="100%" stopColor="#2B2836" />
            </radialGradient>
          </defs>

          {/* Soft dreamy pastel cloud halo behind Curio */}
          <ellipse cx="132" cy="145" rx="115" ry="96" fill="#E9E1F8" opacity="0.52" />
          <circle cx="72" cy="110" r="46" fill="#F7E9B5" opacity="0.38" />
          <circle cx="204" cy="106" r="42" fill="#F4D9CD" opacity="0.38" />

          {/* Tiny floating doodles around Curio */}
          <path
            d="M44 68L48 56M55 72L62 62M61 81L71 77"
            stroke="#F2B84B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M220 56L222.5 49L225 56L232 58.5L225 61L222.5 68L220 61L213 58.5L220 56Z"
            fill="#F7E9B5"
            stroke="#8875B9"
            strokeWidth="1.2"
          />
          <path
            d="M33 135C27 128 36 121 41 127C46 121 55 128 49 135L41 143L33 135Z"
            stroke="#8875B9"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            fill="none"
          />

          {/* Ground desk line */}
          <line
            x1="14"
            y1="244"
            x2="266"
            y2="244"
            stroke="#8875B9"
            strokeOpacity="0.24"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Bottom Book (Warm Butter Yellow + Lavender) */}
          <g>
            <rect
              x="36"
              y="214"
              width="174"
              height="28"
              rx="6"
              fill="#F7E9B5"
              stroke="#3B3749"
              strokeWidth="2"
            />
            <rect
              x="44"
              y="219"
              width="102"
              height="18"
              rx="3"
              fill="#FFFDF9"
              stroke="#3B3749"
              strokeWidth="1.4"
            />
            <rect
              x="148"
              y="214"
              width="62"
              height="28"
              rx="6"
              fill="#C7B6EA"
              stroke="#3B3749"
              strokeWidth="2"
            />
            <line x1="158" y1="224" x2="196" y2="224" stroke="#3B3749" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="158" y1="232" x2="188" y2="232" stroke="#3B3749" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Second Book (Muted Lavender) */}
          <g>
            <rect
              x="52"
              y="186"
              width="148"
              height="28"
              rx="6"
              fill="#B9A6E2"
              stroke="#3B3749"
              strokeWidth="2"
            />
            <rect
              x="60"
              y="192"
              width="80"
              height="16"
              rx="3"
              fill="#FFFDF9"
              stroke="#3B3749"
              strokeWidth="1.4"
            />
            <path d="M155 196H186M155 203H178" stroke="#3B3749" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* Cozy Steaming Mug with Ringed Planet Decal */}
          <g transform="translate(205, 193)">
            {/* Steam wisps */}
            <path
              d="M14 -6C11 -13 18 -17 15 -24M24 -8C21 -15 28 -19 25 -26"
              stroke="#8875B9"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Handle */}
            <path
              d="M34 11C42 11 43 26 34 26"
              stroke="#3B3749"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Mug body */}
            <rect
              x="2"
              y="2"
              width="34"
              height="38"
              rx="7"
              fill="#FFFDF9"
              stroke="#3B3749"
              strokeWidth="2"
            />
            <ellipse cx="19" cy="4" rx="14" ry="3.5" fill="#D29A6D" stroke="#3B3749" strokeWidth="1.5" />
            {/* Tiny Saturn decal */}
            <circle cx="19" cy="22" r="5" fill="#F7E9B5" stroke="#8875B9" strokeWidth="1.4" />
            <ellipse
              cx="19"
              cy="22"
              rx="9"
              ry="2.6"
              transform="rotate(-18 19 22)"
              stroke="#8875B9"
              strokeWidth="1.3"
            />
          </g>

          {/* Curio Sitting Torso & Cute Hind Leg */}
          <ellipse
            cx="132"
            cy="154"
            rx="44"
            ry="36"
            fill={`url(#${furId})`}
            stroke="#3B3749"
            strokeWidth="2.2"
          />
          <ellipse
            cx="171"
            cy="176"
            rx="16"
            ry="12"
            transform="rotate(-10 171 176)"
            fill={`url(#${darkId})`}
            stroke="#3B3749"
            strokeWidth="1.8"
          />
          <ellipse cx="173" cy="177" rx="5.5" ry="4" fill="#F4C5BE" opacity="0.7" />

          {/* Curio Head */}
          <g>
            {/* Fluffy Round Ears */}
            <circle cx="88" cy="56" r="18" fill={`url(#${darkId})`} />
            <circle cx="89" cy="57" r="8" fill="#F4C5BE" opacity="0.55" />
            <circle cx="172" cy="56" r="18" fill={`url(#${darkId})`} />
            <circle cx="171" cy="57" r="8" fill="#F4C5BE" opacity="0.55" />

            {/* Mochi Chubby Face */}
            <path
              d="M130 44C158 44 178 60 181 84C184 109 167 128 130 128C93 128 76 109 79 84C82 60 102 44 130 44Z"
              fill={`url(#${furId})`}
              stroke="#3B3749"
              strokeWidth="2.2"
            />

            {/* Fluffy crown tuft */}
            <path
              d="M123 45C124 35 131 34 133 43C137 37 141 41 137 46"
              fill="#FFFDF9"
              stroke="#3B3749"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Panda Eye Patches */}
            <ellipse
              cx="106"
              cy="86"
              rx="15"
              ry="17"
              transform="rotate(-14 106 86)"
              fill={`url(#${darkId})`}
            />
            <ellipse
              cx="154"
              cy="86"
              rx="15"
              ry="17"
              transform="rotate(14 154 86)"
              fill={`url(#${darkId})`}
            />

            {/* Soft Rosy Cheeks */}
            <ellipse cx="90" cy="103" rx="8.5" ry="5" fill="#F5B8B0" opacity="0.78" />
            <ellipse cx="170" cy="103" rx="8.5" ry="5" fill="#F5B8B0" opacity="0.78" />

            {/* Happy Curved Eyes */}
            <path
              d="M97 87C100 78 111 78 114 87"
              stroke="#FFFDF9"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M146 87C149 78 160 78 163 87"
              stroke="#FFFDF9"
              strokeWidth="3.6"
              strokeLinecap="round"
            />

            {/* Cute Button Nose + Joyful Open Smile */}
            <ellipse cx="130" cy="99" rx="5.2" ry="3.4" fill="#322D3D" />
            <path
              d="M121 106C124 116 136 116 139 106Z"
              fill="#EE8C84"
              stroke="#322D3D"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M125 111.5C128 109.5 132 109.5 135 111.5" fill="#F9B8B2" />

            {/* Nerdy Round Glasses */}
            <circle
              cx="106"
              cy="86"
              r="19.5"
              fill="#FFFFFF"
              fillOpacity="0.14"
              stroke="#3B3749"
              strokeWidth="2.4"
            />
            <circle
              cx="154"
              cy="86"
              r="19.5"
              fill="#FFFFFF"
              fillOpacity="0.14"
              stroke="#3B3749"
              strokeWidth="2.4"
            />
            <path
              d="M125.5 85C128 83 132 83 134.5 85"
              stroke="#3B3749"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M82 84L86.5 85M173.5 85L178 84" stroke="#3B3749" strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M93 75L98 70M141 75L146 70"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>

          {/* Open Purple Cosmos Book Held by Curio */}
          <g>
            {/* Left page/cover */}
            <path
              d="M68 130C88 126 112 132 128 144L126 196C106 186 84 182 62 184L68 130Z"
              fill="#FFFDF9"
              stroke="#3B3749"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M78 144C92 142 106 146 118 153M77 156C91 154 105 158 117 165M76 168C90 166 102 169 114 175"
              stroke="#8875B9"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Right pastel-purple front cover with Saturn emblem */}
            <path
              d="M128 144C148 132 174 126 196 130L188 186C166 183 144 188 126 196L128 144Z"
              fill="#9C87D1"
              stroke="#3B3749"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Saturn illustration on book cover */}
            <circle cx="161" cy="159" r="10.5" fill="#F7E9B5" stroke="#3B3749" strokeWidth="1.6" />
            <ellipse
              cx="161"
              cy="159"
              rx="18"
              ry="5"
              transform="rotate(-18 161 159)"
              stroke="#FFFDF9"
              strokeWidth="2.4"
              fill="none"
            />
            <circle cx="177" cy="144" r="1.8" fill="#F7E9B5" />
            <circle cx="144" cy="172" r="1.5" fill="#F7E9B5" />

            {/* Chubby Panda Paws Gripping the Book */}
            <ellipse
              cx="67"
              cy="155"
              rx="13"
              ry="10"
              transform="rotate(-15 67 155)"
              fill={`url(#${darkId})`}
              stroke="#3B3749"
              strokeWidth="1.8"
            />
            <ellipse
              cx="191"
              cy="155"
              rx="13"
              ry="10"
              transform="rotate(15 191 155)"
              fill={`url(#${darkId})`}
              stroke="#3B3749"
              strokeWidth="1.8"
            />
          </g>
        </svg>
      </button>
    </div>
  );
}

export function HeroExploreGlimpseCard() {
  return (
    <div className="relative rounded-[22px] border border-[#292735]/12 bg-[#FFFDF9]/95 p-4 sm:p-5 shadow-editorial backdrop-blur-sm transition-transform duration-300 lg:rotate-[1.5deg] lg:hover:rotate-0">
      <div className="mb-3.5 flex items-center gap-2 text-xs font-medium text-[#292735]">
        <Sparkles className="h-3.5 w-3.5 text-[#D98F7C]" />
        <span>A glimpse of what you&apos;ll explore...</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {/* Tile 1: Physics Atom */}
        <Link
          href="/knowledge?topic=Quantum%20Entanglement"
          className="group relative flex h-24 items-center justify-center overflow-hidden rounded-[14px] border border-[#8875B9]/25 bg-gradient-to-br from-[#EFE8FC] to-[#E2D6F7] p-3 transition-transform duration-200 hover:-translate-y-0.5"
          aria-label="Explore Quantum Physics"
        >
          <svg viewBox="0 0 90 70" className="h-16 w-auto" fill="none" aria-hidden="true">
            <ellipse cx="45" cy="35" rx="28" ry="11" transform="rotate(30 45 35)" stroke="#7F69BA" strokeWidth="2.2" />
            <ellipse cx="45" cy="35" rx="28" ry="11" transform="rotate(-30 45 35)" stroke="#7F69BA" strokeWidth="2.2" />
            <ellipse cx="45" cy="35" rx="28" ry="11" transform="rotate(90 45 35)" stroke="#9A86D1" strokeWidth="1.8" />
            <circle cx="45" cy="35" r="5.5" fill="#8875B9" />
            <circle cx="24" cy="24" r="2.8" fill="#F7E9B5" stroke="#7F69BA" strokeWidth="1.2" />
            <circle cx="67" cy="46" r="2.8" fill="#F4D9CD" stroke="#7F69BA" strokeWidth="1.2" />
          </svg>
          <span className="sr-only">Quantum Physics</span>
        </Link>

        {/* Tile 2: Nature & Earth */}
        <Link
          href="/knowledge?topic=Earth%20Climate%20Systems"
          className="group relative flex h-24 items-end justify-center overflow-hidden rounded-[14px] border border-[#6C9B83]/25 bg-gradient-to-b from-[#DCE8F5] via-[#E5F2EE] to-[#D9EDE2] transition-transform duration-200 hover:-translate-y-0.5"
          aria-label="Explore Earth & Climate"
        >
          <svg viewBox="0 0 120 76" className="h-full w-full" fill="none" aria-hidden="true">
            <circle cx="92" cy="18" r="8" fill="#F7E9B5" />
            <path d="M0 60L34 26L68 58L94 34L120 56V76H0V60Z" fill="#A9C9BA" />
            <path d="M24 26L34 26L42 36L31 39L24 26Z" fill="#FFFDF9" opacity="0.85" />
            <path d="M0 62C30 50 72 56 120 66V76H0V62Z" fill="#7BAE95" />
          </svg>
          <span className="sr-only">Earth &amp; Climate</span>
        </Link>

        {/* Tile 3: Space Rocket */}
        <Link
          href="/knowledge?topic=Special%20Relativity%20and%20Cosmos"
          className="group relative flex h-28 items-center justify-center overflow-hidden rounded-[14px] border border-[#7A9CC2]/25 bg-gradient-to-b from-[#C7DCF2] to-[#DCE8F5] transition-transform duration-200 hover:-translate-y-0.5"
          aria-label="Explore Space & Relativity"
        >
          <svg viewBox="0 0 110 90" className="h-24 w-auto" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="2" fill="#FFFDF9" />
            <circle cx="88" cy="22" r="2.5" fill="#F7E9B5" />
            {/* Soft clouds */}
            <path d="M8 78C8 68 22 64 30 70C37 60 56 62 60 74C68 68 86 70 90 80H8V78Z" fill="#FFFDF9" opacity="0.9" />
            {/* Rocket flame */}
            <path d="M40 58L32 72L46 64Z" fill="#F7B77A" />
            {/* Cute rocket body */}
            <g transform="rotate(34 55 42)">
              <path d="M55 16C64 26 65 44 62 56H48C45 44 46 26 55 16Z" fill="#FFFDF9" stroke="#3B3749" strokeWidth="1.8" />
              <path d="M55 16C59 21 61 25 62 28H48C49 25 51 21 55 16Z" fill="#D98F7C" stroke="#3B3749" strokeWidth="1.5" />
              <circle cx="55" cy="39" r="5" fill="#8875B9" stroke="#3B3749" strokeWidth="1.5" />
              <path d="M48 48L41 56H48V48ZM62 48L69 56H62V48Z" fill="#D98F7C" stroke="#3B3749" strokeWidth="1.5" />
            </g>
          </svg>
          <span className="sr-only">Space &amp; Cosmos</span>
        </Link>

        {/* Tile 4: History & Architecture */}
        <Link
          href="/knowledge?topic=Roman%20Republican%20Institutions"
          className="group relative flex h-28 items-end justify-center overflow-hidden rounded-[14px] border border-[#D4B96A]/30 bg-gradient-to-b from-[#FDF1C7] to-[#F7E9B5] transition-transform duration-200 hover:-translate-y-0.5"
          aria-label="Explore History & Architecture"
        >
          <svg viewBox="0 0 110 90" className="h-24 w-auto" fill="none" aria-hidden="true">
            <path d="M18 32L55 14L92 32H18Z" fill="#F2D7A4" stroke="#3B3749" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="24" y="32" width="62" height="6" fill="#E8C78B" stroke="#3B3749" strokeWidth="1.4" />
            <rect x="28" y="38" width="9" height="36" fill="#FFFDF9" stroke="#3B3749" strokeWidth="1.4" />
            <rect x="44" y="38" width="9" height="36" fill="#FFFDF9" stroke="#3B3749" strokeWidth="1.4" />
            <rect x="59" y="38" width="9" height="36" fill="#FFFDF9" stroke="#3B3749" strokeWidth="1.4" />
            <rect x="74" y="38" width="9" height="36" fill="#FFFDF9" stroke="#3B3749" strokeWidth="1.4" />
            <rect x="20" y="74" width="70" height="8" rx="2" fill="#E8C78B" stroke="#3B3749" strokeWidth="1.5" />
          </svg>
          <span className="sr-only">History &amp; Architecture</span>
        </Link>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#292735]/10 pt-3 text-xs text-[#625F6E]">
        <span>Today&apos;s edition adapts in real time</span>
        <Link
          href="/discover"
          className="inline-flex items-center gap-1 font-semibold text-[#6D59A2] hover:text-[#292735] whitespace-nowrap"
        >
          <span>Open feed</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

export function FloatingKnowledgeDoodles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Top pastel atmosphere waves */}
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#E9E1F8]/50 blur-3xl" />
      <div className="absolute right-[-6rem] top-8 h-96 w-96 rounded-full bg-[#F7E9B5]/45 blur-3xl" />
      <div className="absolute left-1/3 bottom-0 h-72 w-72 rounded-full bg-[#F4D9CD]/35 blur-3xl" />

      {/* Subtle twinkling stars */}
      <svg
        viewBox="0 0 24 24"
        className="animate-doodle-twinkle absolute left-[46%] top-7 h-5 w-5 text-[#F2B84B]"
        fill="currentColor"
      >
        <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
      </svg>

      <svg
        viewBox="0 0 24 24"
        className="animate-doodle-twinkle absolute right-[6%] top-10 h-4 w-4 text-[#8875B9]/70"
        style={{ animationDelay: "1.2s" }}
        fill="currentColor"
      >
        <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
      </svg>

      {/* Hand-drawn paper plane with dotted loop near bottom-center of hero */}
      <svg
        viewBox="0 0 180 65"
        fill="none"
        className="hidden md:block absolute left-[35%] bottom-3 h-12 w-auto opacity-65"
      >
        <path
          d="M10 46C34 46 42 28 56 32C68 35 58 50 48 44C38 38 66 20 112 24"
          stroke="#8875B9"
          strokeWidth="1.8"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <path
          d="M114 23L156 12L134 36L127 27L114 23Z"
          fill="#E9E1F8"
          stroke="#6D59A2"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
