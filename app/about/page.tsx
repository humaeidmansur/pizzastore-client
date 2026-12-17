import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="bg-[#FBF6F1]">
      <section className="bg-[#5A1712] text-white py-16">
        <div className="container-shell">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#F2C9A0]">About PizzaHub</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold">Crafted with Passion</h1>
          <p className="mt-4 max-w-2xl text-[#F0D9D2]">PizzaHub connects pizza lovers with trusted local vendors serving fresh, handcrafted pizzas.</p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-shell grid gap-10 lg:grid-cols-2 items-center">
          <div>
            <h2 className="font-display text-4xl font-bold text-[#2A1A17]">Our Story</h2>
            <p className="mt-5 text-lg leading-8 text-[#6F5B55]">PizzaHub was built to make great pizza easy to discover and order. We partner with passionate local vendors who use quality ingredients and time-tested recipes.</p>
            <p className="mt-4 text-lg leading-8 text-[#6F5B55]">Whether you love classic cheese, bold BBQ chicken, or spicy favorites, PizzaHub brings the best local pizzas to your doorstep.</p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[["2k+","Happy Customers"],["50+","Menu Items"],["100%","Fresh Ingredients"]].map(([n,l]) => (
                <div key={l} className="surface rounded-2xl p-5 text-center">
                  <p className="font-display text-3xl font-bold text-primary">{n}</p>
                  <p className="mt-1 text-sm text-[#6F5B55]">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(90,23,18,0.15)] relative aspect-[5/4]">
            <Image src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=1200&auto=format&fit=crop" alt="Fresh pizza" fill className="object-cover" />
          </div>
        </div>
      </section>
    </div>
  );
}

