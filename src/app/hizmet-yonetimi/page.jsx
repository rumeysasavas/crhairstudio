import AddServiceForm from "@/app/components/AddServiceForm";
import ServicesList from "@/app/components/ServicesList";

export default function HizmetYonetimiPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 p-6">
      <AddServiceForm />
      <section>
        <h2 className="mb-4 text-xl font-semibold">Kayıtlı Hizmetler</h2>
        <ServicesList />
      </section>
    </main>
  );
}