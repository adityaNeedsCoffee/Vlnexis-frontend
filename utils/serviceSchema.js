export function buildServiceJsonLd(doc, baseUrl = "https://www.vlnexis.com") {
   const pageUrl = `${baseUrl}/${doc.slug}/`;
  const serviceId = `${pageUrl}#service`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Services",
            item: `${baseUrl}/services-provided/`,
          },  
          {
            "@type": "ListItem",
            position: 3,
            name: doc.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Service",
        "@id": serviceId,
        name: doc.title,
        slogan: doc.tagline,
        description: doc.metaDescription,
        url: pageUrl,
        image: `${baseUrl}${doc.bannerImage}`,
        provider: {
          "@type": "AccountingService",
          "@id": `${baseUrl}/#organization`,
          name: "VL Nexis Private Limited",
          url: baseUrl,
        },
        areaServed: {
          "@type": "Country",
          name: "India",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${doc.title} — Services`,
          itemListElement: (doc.items || []).map((item) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              "@id": `${pageUrl}#${item.slug}`,
              name: item.title,
              description: item.description,
            },
          })),
        },
      },
    ],
  };
}