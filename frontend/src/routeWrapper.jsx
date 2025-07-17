// src/components/RouteWrapper.jsx
import { Helmet } from 'react-helmet-async';

const RouteWrapper = ({ element, seo = {} }) => {
  const defaultSEO = {
    title: "Creepy's Natural Care Academy | Organic Skincare Certification",
    description: "Learn handmade organic cosmetics with accredited courses",
    keywords: "organic skincare, handmade cosmetics, certification"
  };

  const mergedSEO = { ...defaultSEO, ...seo };

  return (
    <>
      <Helmet>
        <title>{mergedSEO.title}</title>
        <meta name="description" content={mergedSEO.description} />
        <meta name="keywords" content={mergedSEO.keywords} />
        <meta property="og:title" content={mergedSEO.title} />
        <meta property="og:description" content={mergedSEO.description} />
      </Helmet>
      {element}
    </>
  );
};

export default RouteWrapper;