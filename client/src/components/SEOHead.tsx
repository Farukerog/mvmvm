import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  structuredData?: object;
}

export default function SEOHead({
  title,
  description,
  canonical,
  ogImage,
  ogType = 'website',
  structuredData
}: SEOHeadProps) {
  useEffect(() => {
    // Set document title
    document.title = title;

    // Remove existing meta tags that we'll be setting
    const existingMetas = document.querySelectorAll(
      'meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]'
    );
    existingMetas.forEach(meta => meta.remove());

    // Create and set meta tags
    const head = document.head;

    // Description
    const descriptionMeta = document.createElement('meta');
    descriptionMeta.name = 'description';
    descriptionMeta.content = description;
    head.appendChild(descriptionMeta);

    // Canonical URL
    if (canonical) {
      const canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonical;
      head.appendChild(canonicalLink);
    }

    // Open Graph tags
    const ogTags = [
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: ogType },
      { property: 'og:site_name', content: 'MVM Gayrimenkul' },
      { property: 'og:locale', content: 'tr_TR' }
    ];

    if (canonical) {
      ogTags.push({ property: 'og:url', content: canonical });
    }

    if (ogImage) {
      ogTags.push({ property: 'og:image', content: ogImage });
      ogTags.push({ property: 'og:image:alt', content: title });
    }

    ogTags.forEach(tag => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', tag.property);
      meta.content = tag.content;
      head.appendChild(meta);
    });

    // Twitter Card tags
    const twitterTags = [
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description }
    ];

    if (ogImage) {
      twitterTags.push({ name: 'twitter:image', content: ogImage });
    }

    twitterTags.forEach(tag => {
      const meta = document.createElement('meta');
      meta.name = tag.name;
      meta.content = tag.content;
      head.appendChild(meta);
    });

    // Structured Data (JSON-LD)
    if (structuredData) {
      // Remove existing structured data
      const existingStructuredData = document.querySelector('script[type="application/ld+json"]');
      if (existingStructuredData) {
        existingStructuredData.remove();
      }

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      head.appendChild(script);
    }

    // Cleanup function
    return () => {
      // Note: We don't clean up on unmount as this could interfere with other pages
      // The useEffect dependency will handle updates when props change
    };
  }, [title, description, canonical, ogImage, ogType, structuredData]);

  return null; // This component doesn't render anything visible
}