import { notFound } from "next/navigation";
import ServiceDetail from "./ServiceDetail";

// Step 1: Server-side fetch helper for ONE service.
// Next.js caches this and re-fetches at most once per hour.
async function getServiceData(slug) {
  // CHECK THIS URL: it must be the same endpoint your useService hook calls.
  const res = await fetch(`${process.env.BACKEND_URL}/services/${slug}`, {
    next: { revalidate: 3600 },
  });

  if (res.status === 404) return null; // service does not exist
  if (!res.ok) throw new Error(`Failed to load service (${res.status})`);

  const json = await res.json();
  // CHECK THIS LINE: it must return { service, previous, next }.
  // If your API wraps the data, e.g. { data: { service, previous, next } }, this unwraps it.
  return json.data ?? json;
}

// Step 2: Pre-build all service pages (unchanged from your version).
export async function generateStaticParams() {
  const res = await fetch(`${process.env.BACKEND_URL}/services`);
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.data ?? json.services ?? []);

  return list
    .filter((s) => Boolean(s?.slug))
    .map((s) => ({ slug: s.slug }));
}

// Step 3: SEO title + description, which show up in View Source and in Google.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getServiceData(slug);
  console.log("generateMetadata data:", data);

  if (!data?.service) return { title: "Service not found" };

  return {
    title: data.service.metaTitle,
    description: data.service.metaDecsription || undefined,
  };
}

// Step 4: The page fetches on the server and passes the data down as props.
export default async function Page({ params }) {
  const { slug } = await params;
  const data = await getServiceData(slug);

  if (!data?.service) notFound(); // shows the 404 page

  return (
    <ServiceDetail
      service={data.service}
      previous={data.previous}
      next={data.next}
    />
  );
}