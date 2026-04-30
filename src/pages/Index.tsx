import { Check } from "lucide-react";
import LeadForm from "@/components/LeadForm";

const bullets = [
  "The Speed to Lead workflow that responds in under 8 seconds",
  "The Database Reactivation system that turns dead leads into booked calls",
  "The No-Show Recovery AI that rescues 40% of lost appointments",
];

const Index = () => {
  return (
    <main className="min-h-screen w-full bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center px-5 py-10 sm:py-14">
        {/* Logo */}
        <img
          src="/logo.png"
          alt="Insiders Media"
          className="h-14 w-auto"
          width={56}
          height={56}
        />

        {/* Badge */}
        <div className="mt-7">
          <span className="gradient-border-pill">
            Free Playbook for Business / Agency Owners
          </span>
        </div>

        {/* Headline + glow */}
        <h1 className="headline-glow mt-6 text-center text-[1.75rem] sm:text-[2rem] leading-[1.1] font-extrabold tracking-tight text-foreground">
          Your Agency Is Generating Leads. You're Just Losing Them Before Your Team Picks Up the Phone.
        </h1>

        {/* Subheadline */}
        <p className="mt-5 text-center text-[0.95rem] sm:text-base leading-relaxed text-muted-foreground">
          The average insurance agency responds to a new lead in 47 minutes. By then, they've already called your competitor. This free playbook shows you the exact 3-workflow AI system fixing that.
        </p>

        {/* Bullets */}
        <ul className="mt-7 w-full space-y-3.5">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center">
                <Check
                  className="h-5 w-5 text-gradient-brand"
                  strokeWidth={3}
                  style={{
                    stroke: "url(#brand-stroke)",
                  }}
                />
              </span>
              <span className="text-[0.95rem] leading-snug text-foreground/90">
                {b}
              </span>
            </li>
          ))}
        </ul>

        {/* SVG gradient definition for checkmark stroke */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <linearGradient id="brand-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4FC3F7" />
              <stop offset="100%" stopColor="#9B59B6" />
            </linearGradient>
          </defs>
        </svg>

        {/* Prompt */}
        <p className="mt-9 text-center text-sm text-muted-foreground">
          Where should we send your free access?
        </p>

        {/* Form */}
        <div className="mt-4 w-full">
          <LeadForm />
        </div>
      </div>
    </main>
  );
};

export default Index;
