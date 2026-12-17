import { ChefHat, Truck, Leaf } from "lucide-react";

const features = [
  { icon: Leaf, title: "Fresh Ingredients", description: "Every pizza starts with quality ingredients, from ripe tomatoes to real mozzarella." },
  { icon: ChefHat, title: "Expert Vendors", description: "Order from trusted local pizza makers who care about craft and flavor." },
  { icon: Truck, title: "Fast Delivery", description: "Hot, delicious pizza delivered to your door with reliable order tracking." },
];

export function WhyChooseSection() {
  return (
    <section className="section-pad bg-[#5A1712] text-white">
      <div className="container-shell">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#F2C9A0]">Why PizzaHub</p>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">More Than Just Pizza</h2>
          <p className="mt-4 text-[#F0D9D2]">We connect hungry customers with the best local pizza vendors.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D9A15B] text-[#3F120F]">
                <f.icon className="h-7 w-7" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-semibold">{f.title}</h3>
              <p className="mt-3 leading-7 text-[#F0D9D2]">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
