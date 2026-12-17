import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="bg-[#FBF6F1]">
      <section className="bg-[#5A1712] text-white py-16">
        <div className="container-shell">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#F2C9A0]">Contact Us</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Get in Touch</h1>
          <p className="mt-4 max-w-2xl text-[#F0D9D2]">Have a question or need help with an order? We&apos;re here for you.</p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-shell grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: MapPin, title: "Address", lines: ["123 Pizza Street", "Food City, FC 10001"] },
            { icon: Phone, title: "Phone", lines: ["+1 (555) 123-4567", "Mon–Sun, 9am–10pm"] },
            { icon: Mail, title: "Email", lines: ["support@pizzahub.com", "partners@pizzahub.com"] },
            { icon: Clock, title: "Hours", lines: ["Every day", "9:00 AM – 10:00 PM"] },
          ].map((c) => (
            <div key={c.title} className="surface rounded-2xl p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8EAE5] text-primary"><c.icon className="h-5 w-5" /></div>
              <h2 className="mt-4 font-display text-xl font-semibold text-[#2A1A17]">{c.title}</h2>
              <div className="mt-2 space-y-1 text-sm text-[#6F5B55]">{c.lines.map((l) => <p key={l}>{l}</p>)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
