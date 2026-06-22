import { useEffect } from 'react';

export default function SchemaMarkup() {
  useEffect(() => {
    const medicalOrgSchema = {
      "@context": "https://schema.org",
      "@type": "MedicalOrganization",
      "name": "Aura Specialist Clinic",
      "url": window.location.origin,
      "logo": `${window.location.origin}/logo.png`,
      "image": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
      "description": "Premium private specialist health practice offering general medicine, advanced dermatology, and cosmetic dentistry.",
      "telephone": "+1-555-724-4633",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "742 Evergreen Terrace, Suite 100",
        "addressLocality": "Medical Hill",
        "addressRegion": "NY",
        "postalCode": "10021",
        "addressCountry": "US"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "40.7644",
        "longitude": "-73.9626"
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": "09:00",
          "closes": "17:00"
        }
      ],
      "sameAs": [
        "https://www.facebook.com/auraspecialistclinic",
        "https://www.linkedin.com/company/auraclinic"
      ],
      "medicalSpecialty": [
        "https://schema.org/Dermatology",
        "https://schema.org/GeneralPediatrics",
        "https://schema.org/PrimaryCare"
      ]
    };

    const physicianVanceSchema = {
      "@context": "https://schema.org",
      "@type": "Physician",
      "name": "Dr. Sarah Vance, MD",
      "image": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
      "telephone": "+1-555-724-4633",
      "medicalSpecialty": "https://schema.org/PrimaryCare",
      "worksFor": {
        "@type": "MedicalOrganization",
        "name": "Aura Specialist Clinic"
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "742 Evergreen Terrace, Suite 100",
        "addressLocality": "Medical Hill",
        "addressRegion": "NY",
        "postalCode": "10021",
        "addressCountry": "US"
      }
    };

    // Inject Medical Org Schema
    const scriptOrg = document.createElement('script');
    scriptOrg.type = 'application/ld+json';
    scriptOrg.id = 'schema-medical-org';
    scriptOrg.innerHTML = JSON.stringify(medicalOrgSchema);
    document.head.appendChild(scriptOrg);

    // Inject Phy Vance Schema
    const scriptVance = document.createElement('script');
    scriptVance.type = 'application/ld+json';
    scriptVance.id = 'schema-physician-vance';
    scriptVance.innerHTML = JSON.stringify(physicianVanceSchema);
    document.head.appendChild(scriptVance);

    return () => {
      // Clean up on unmount
      const existingOrg = document.getElementById('schema-medical-org');
      if (existingOrg) existingOrg.remove();

      const existingVance = document.getElementById('schema-physician-vance');
      if (existingVance) existingVance.remove();
    };
  }, []);

  return null; // Side effect only
}
