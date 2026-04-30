import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const NOTION_URL =
  "https://rift-currant-80d.notion.site/How-Insurance-Agencies-Book-30-50-More-Appointments-With-AI-Without-Hiring-Reps-or-Spending-More-o-352d5acd3e0081869eace8f20e232b1d";

const leadSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, { message: "Please enter your name" })
    .max(100, { message: "Name must be under 100 characters" }),
  email: z
    .string()
    .trim()
    .email({ message: "Please enter a valid email" })
    .max(255, { message: "Email must be under 255 characters" }),
  company_name: z
    .string()
    .trim()
    .min(1, { message: "Please enter your company name" })
    .max(120, { message: "Company name must be under 120 characters" }),
});

type LeadValues = z.infer<typeof leadSchema>;

const initial: LeadValues = { full_name: "", email: "", company_name: "" };

const LeadForm = () => {
  const [values, setValues] = useState<LeadValues>(initial);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: keyof LeadValues) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const parsed = leadSchema.safeParse(values);
    if (!parsed.success) {
      const first = parsed.error.issues[0]?.message ?? "Please check the form";
      toast.error(first);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("leads").insert({
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      company_name: parsed.data.company_name,
    });

    if (error) {
      console.error("Lead insert failed:", error.message);
      toast.error("Something went wrong. Please try again.");
      setSubmitting(false);
      return;
    }

    // Fire-and-forget email notification — don't block the redirect
    supabase.functions
      .invoke("notify-new-lead", {
        body: {
          full_name: parsed.data.full_name,
          email: parsed.data.email,
          company_name: parsed.data.company_name,
        },
      })
      .catch((err) => console.error("notify-new-lead failed:", err));

    window.location.href = NOTION_URL;
  };

  const inputClass =
    "w-full rounded-lg bg-input text-foreground placeholder:text-muted-foreground " +
    "border border-border px-4 py-3 text-base outline-none " +
    "transition-[border-color,box-shadow] duration-200 " +
    "focus:border-primary focus:ring-2 focus:ring-primary/40 focus:shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]";

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="full_name" className="sr-only">Full Name</label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.full_name}
            onChange={handleChange("full_name")}
            className={inputClass}
            required
            maxLength={100}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="sr-only">Email Address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Your email"
            value={values.email}
            onChange={handleChange("email")}
            className={inputClass}
            required
            maxLength={255}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="company_name" className="sr-only">Company Name</label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            autoComplete="organization"
            placeholder="Your Company name"
            value={values.company_name}
            onChange={handleChange("company_name")}
            className={inputClass}
            required
            maxLength={120}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-brand mt-2 w-full rounded-xl py-4 text-base sm:text-lg font-bold tracking-tight"
        >
          {submitting ? "Sending…" : "Send Me the Free Playbook"}
        </button>

        <p className="text-center text-xs text-muted-foreground pt-1">
          No spam. No pitch calls. Just the playbook.
        </p>
      </form>
    </div>
  );
};

export default LeadForm;
