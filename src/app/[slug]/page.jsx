import { notFound } from "next/navigation";
import { buildServiceJsonLd } from "../../../utils/serviceSchema";
import ServiceDetail from "./ServiceDetail";

async function getServiceData(slug) {
  const res = await fetch(`${process.env.BACKEND_URL}/services/${slug}`, {
    next: { revalidate: 3600 },
  });

  if (res.status === 404) return null; // service does not exist
  if (!res.ok) throw new Error(`Failed to load service (${res.status})`);

  const json = await res.json();
  return json.data ?? json;
}

export async function generateStaticParams() {
  const res = await fetch(`${process.env.BACKEND_URL}/services`);
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.data ?? json.services ?? []);

  return list
    .filter((s) => Boolean(s?.slug))
    .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getServiceData(slug);
  console.log("generateMetadata data:", data);

  if (!data?.service) return { title: "Service not found" };

  return {
    title: data.service.metaTitle,
    description: data.service.metaDescription || undefined,
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const data = await getServiceData(slug);
  if (!data?.service) notFound(); 
  const serviceJsonLd = buildServiceJsonLd(data.service);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ServiceDetail
        service={data.service}
        previous={data.previous}
        next={data.next}
      />
    </>
  );
}