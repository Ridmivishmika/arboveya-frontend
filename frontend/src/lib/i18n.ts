export const SUPPORTED_LOCALES = ['de', 'fr', 'es', 'it', 'pt'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type AppLocale = 'en' | SupportedLocale;

export function isSupportedLocale(value: string): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function getLocaleFromPathname(pathname?: string | null): AppLocale {
  if (!pathname) return 'en';
  const seg = pathname.split('/').filter(Boolean)[0];
  return seg && isSupportedLocale(seg) ? seg : 'en';
}

const LOCALIZABLE_PREFIXES = ['/shop', '/about', '/contact', '/blog'];

export function isLocalizablePath(pathname?: string | null): boolean {
  if (!pathname || pathname === '/') return true;
  const clean = stripLocalePrefix(pathname);
  if (clean === '/') return true;
  return LOCALIZABLE_PREFIXES.some((p) => clean === p || clean.startsWith(`${p}/`));
}

export function stripLocalePrefix(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0 && isSupportedLocale(parts[0])) {
    const rest = parts.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export function localizePath(path: string, locale: AppLocale): string {
  const [rawPath, query] = path.split('?');
  const cleanPath = stripLocalePrefix(rawPath || '/');
  if (!isLocalizablePath(cleanPath)) {
    return path;
  }
  const localized =
    locale === 'en'
      ? cleanPath
      : cleanPath === '/'
        ? `/${locale}`
        : `/${locale}${cleanPath}`;
  return query ? `${localized}?${query}` : localized;
}

export interface BannerItemText {
  title: string;
  subtitle: string;
}

export interface UiTranslations {
  nav: {
    home: string;
    shop: string;
    blogs: string;
    about: string;
    contact: string;
    signIn: string;
    signOut: string;
  };
  footer: {
    tagline: string;
    description: string;
    explore: string;
    wellnessNeeds: string;
    shop: string;
    about: string;
    blogs: string;
    privacy: string;
    terms: string;
    refund: string;
    contact: string;
    languagesLabel: string;
  };
  about: {
    badge: string;
    title: string;
    subtitle: string;
    ourStory: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    seoTitle: string;
    seoDescription: string;
  };
  contact: {
    badge: string;
    title: string;
    subtitle: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    sending: string;
    directChannels: string;
    seoTitle: string;
    seoDescription: string;
  };
  shop: {
    title: string;
    subtitle: string;
    allProducts: string;
    allWellnessNeeds: string;
    categories: string;
    wellnessNeed: string;
    searchPlaceholder: string;
    addToCart: string;
    added: string;
    viewDetails: string;
    noProducts: string;
    clearFilters: string;
    inStock: string;
    outOfStock: string;
  };
  product: {
    backToShop: string;
    description: string;
    specifications: string;
    ingredients: string;
    howToUse: string;
    reviews: string;
    addToCart: string;
    buyNow: string;
    inStock: string;
    outOfStock: string;
    quantity: string;
    relatedProducts: string;
  };
  blog: {
    seoTitle: string;
    seoDescription: string;
  };
}

export interface LocalizedContent extends UiTranslations {
  locale: SupportedLocale;
  htmlLang: string;
  ogLocale: string;
  languageName: string;
  regionLabel: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDescription: string;
  ctaShop: string;
  ctaLearnMore: string;
  valueBannerItems: [BannerItemText, BannerItemText, BannerItemText, BannerItemText];
  wellnessSectionTitle: string;
  bestSellersTitle: string;
  bestSellerBadge: string;
  productTypeSectionTitle: string;
  shopAllLabel: string;
  trustBadgeItems: [BannerItemText, BannerItemText, BannerItemText, BannerItemText];
}

export const EN_UI: UiTranslations = {
  nav: {
    home: 'Home',
    shop: 'Shop',
    blogs: 'Blogs',
    about: 'About Us',
    contact: 'Contact Us',
    signIn: 'Sign In',
    signOut: 'Sign Out',
  },
  footer: {
    tagline: "Nature's Healing, Perfected",
    description:
      "Dedicated to authentic herbal wellness, crafted from nature's purest botanical harvests to rejuvenate mind, body, and vitality.",
    explore: 'Explore',
    wellnessNeeds: 'Wellness Needs',
    shop: 'Shop',
    about: 'About Us',
    blogs: 'Blogs',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    refund: 'Refund Policy',
    contact: 'Contact Us',
    languagesLabel: 'International Shipping & Languages:',
  },
  about: {
    badge: 'Rooted in Nature & Wellness',
    title: 'About Arboveya',
    subtitle:
      'Rooted in nature, inspired by wellness. We bring the healing power of authentic herbal botanicals to your everyday life.',
    ourStory: 'OUR STORY',
    missionTitle: 'Our Mission',
    missionText: 'To provide premium herbal wellness solutions that support healthier lifestyles worldwide.',
    visionTitle: 'Our Vision',
    visionText: 'To become a trusted global herbal wellness brand.',
    seoTitle: 'About Us — Pure Herbal Wellness & Botanical Heritage',
    seoDescription:
      'Learn about Arboveya’s mission to bring pure, ethically sourced herbal and botanical wellness products from trusted growers to customers across Europe, USA, Canada, Brazil, and worldwide.',
  },
  contact: {
    badge: 'Customer & Partner Support',
    title: 'Contact Arboveya',
    subtitle:
      'Have questions about our herbal products, international shipping, or orders? Our team is here to help.',
    formTitle: 'Send Us a Message',
    nameLabel: 'Full Name',
    namePlaceholder: 'Your full name',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    subjectLabel: 'Subject',
    subjectPlaceholder: 'How can we help?',
    messageLabel: 'Message',
    messagePlaceholder: 'Write your message here...',
    sendButton: 'Send Message',
    sending: 'Sending...',
    directChannels: 'Direct Contact Channels',
    seoTitle: 'Contact Us — Customer Support & International Order Inquiries',
    seoDescription:
      'Reach out to the Arboveya team for product guidance, international shipping inquiries (Europe, USA, Canada, Brazil), or seller partnerships.',
  },
  shop: {
    title: 'Herbal Wellness Shop',
    subtitle: 'Pure botanical formulations crafted for daily vitality and balance.',
    allProducts: 'All Products',
    allWellnessNeeds: 'All Wellness Needs',
    categories: 'Categories',
    wellnessNeed: 'Wellness Need',
    searchPlaceholder: 'Search herbal products...',
    addToCart: 'Add to Cart',
    added: 'Added',
    viewDetails: 'View Details',
    noProducts: 'No products match your selected filters.',
    clearFilters: 'Clear Filters',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
  },
  product: {
    backToShop: 'Back to Shop',
    description: 'Description',
    specifications: 'Specifications',
    ingredients: 'Ingredients',
    howToUse: 'How to Use',
    reviews: 'Reviews',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    quantity: 'Quantity',
    relatedProducts: 'Related Products',
  },
  blog: {
    seoTitle: 'Wellness Journal & Herbal Guides',
    seoDescription:
      'Read expert articles on herbal wellness, natural teas, botanical skincare, holistic nutrition, and mindfulness from the Arboveya community.',
  },
};

export const LOCALIZED_CONTENT: Record<SupportedLocale, LocalizedContent> = {
  de: {
    locale: 'de',
    htmlLang: 'de',
    ogLocale: 'de_DE',
    languageName: 'Deutsch',
    regionLabel: 'Deutschland · Österreich · Schweiz',
    seoTitle: 'Arboveya — Natürliche Kräuter-Wellness & Botanische Produkte',
    seoDescription:
      'Entdecken Sie hochwertige Kräuter-Wellness-Produkte, Bio-Kräutertees und natürliche Pflanzenextrakte von Arboveya. Schneller internationaler Versand nach Deutschland, Österreich und in die Schweiz.',
    keywords: [
      'Arboveya',
      'Kräuter Wellness Produkte',
      'Bio Kräutertee kaufen',
      'natürliche Nahrungsergänzung',
      'Ayurveda Kräuter Deutschland',
      'pflanzliche Naturheilmittel',
      'botanische Hautpflege',
    ],
    heroBadge: '100% Reine & Ethische Botanische Formeln',
    heroTitleLine1: 'Die Heilkraft der',
    heroTitleLine2: 'Natur, vollendet',
    heroDescription:
      'Hochwertige Kräuter-Wellness-Produkte aus den feinsten Inhaltsstoffen der Natur für einen gesünderen und ausgeglichenen Lebensstil.',
    ctaShop: 'JETZT KAUFEN',
    ctaLearnMore: 'MEHR ERFAHREN',
    valueBannerItems: [
      { title: '100% NATÜRLICH', subtitle: 'Reine & Bio-Zutaten' },
      { title: 'OHNE CHEMIE', subtitle: 'Sichere & reine Rezepturen' },
      { title: 'PREMIUM QUALITÄT', subtitle: 'Höchste Qualitätsstandards' },
      { title: 'WELTWEITER VERSAND', subtitle: 'Schnelle & sichere Lieferung' },
    ],
    wellnessSectionTitle: 'PRODUKTE NACH GESUNDHEITSZIEL FINDEN',
    bestSellersTitle: 'BESTSELLER',
    bestSellerBadge: 'BESTSELLER',
    productTypeSectionTitle: 'NACH PRODUKTART EINKAUFEN',
    shopAllLabel: 'ALLE ANSEHEN',
    trustBadgeItems: [
      { title: 'NATÜRLICHE ZUTATEN', subtitle: 'Rein & Biologisch' },
      { title: 'NACHHALTIGE PRAKTIKEN', subtitle: 'Umweltfreundlich' },
      { title: 'GEPRÜFTE QUALITÄT', subtitle: 'Getestet & Zertifiziert' },
      { title: 'MIT SORGFALT GEFERTIGT', subtitle: 'Für Ihr Wohlbefinden' },
    ],
    nav: {
      home: 'Startseite',
      shop: 'Shop',
      blogs: 'Blog',
      about: 'Über uns',
      contact: 'Kontakt',
      signIn: 'Anmelden',
      signOut: 'Abmelden',
    },
    footer: {
      tagline: 'Die Heilkraft der Natur, vollendet',
      description:
        'Gewidmet authentischer Kräuter-Wellness aus den reinsten botanischen Ernten der Natur für Körper, Geist und Vitalität.',
      explore: 'Entdecken',
      wellnessNeeds: 'Gesundheitsziele',
      shop: 'Shop',
      about: 'Über uns',
      blogs: 'Blog',
      privacy: 'Datenschutz',
      terms: 'AGB',
      refund: 'Widerruf & Erstattung',
      contact: 'Kontakt',
      languagesLabel: 'Internationaler Versand & Sprachen:',
    },
    about: {
      badge: 'Verwurzelt in Natur & Wellness',
      title: 'Über Arboveya',
      subtitle:
        'Verwurzelt in der Natur, inspiriert von Wohlbefinden. Wir bringen die Heilkraft authentischer Kräuter in Ihren Alltag.',
      ourStory: 'UNSERE GESCHICHTE',
      missionTitle: 'Unsere Mission',
      missionText: 'Hochwertige Kräuter-Wellness-Lösungen für einen gesünderen Lebensstil weltweit anzubieten.',
      visionTitle: 'Unsere Vision',
      visionText: 'Eine weltweit vertrauenswürdige Marke für Kräuter-Wellness zu werden.',
      seoTitle: 'Über uns — Reine Kräuter-Wellness & Botanisches Erbe',
      seoDescription:
        'Erfahren Sie mehr über Arboveyas Mission, reine, ethisch bezogene Kräuter- und Wellnessprodukte nach Deutschland, Österreich, in die Schweiz und weltweit zu liefern.',
    },
    contact: {
      badge: 'Kunden- & Partnersupport',
      title: 'Arboveya Kontaktieren',
      subtitle:
        'Haben Sie Fragen zu unseren Kräuterprodukten, dem Versand nach Europa oder Ihren Bestellungen? Unser Team hilft Ihnen gerne weiter.',
      formTitle: 'Nachricht senden',
      nameLabel: 'Vollständiger Name',
      namePlaceholder: 'Ihr vollständiger Name',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'sie@beispiel.de',
      subjectLabel: 'Betreff',
      subjectPlaceholder: 'Wie können wir helfen?',
      messageLabel: 'Nachricht',
      messagePlaceholder: 'Schreiben Sie Ihre Nachricht hier...',
      sendButton: 'Nachricht senden',
      sending: 'Wird gesendet...',
      directChannels: 'Direkte Kontaktkanäle',
      seoTitle: 'Kontakt — Kundenservice & Bestellanfragen',
      seoDescription:
        'Kontaktieren Sie das Arboveya-Team für Produktberatung, Versand nach Deutschland, Österreich und in die Schweiz oder Partnerschaften.',
    },
    shop: {
      title: 'Kräuter-Wellness Shop',
      subtitle: 'Reine botanische Formeln für tägliche Vitalität und Balance.',
      allProducts: 'Alle Produkte',
      allWellnessNeeds: 'Alle Gesundheitsziele',
      categories: 'Kategorien',
      wellnessNeed: 'Gesundheitsziel',
      searchPlaceholder: 'Kräuterprodukte suchen...',
      addToCart: 'In den Warenkorb',
      added: 'Hinzugefügt',
      viewDetails: 'Details ansehen',
      noProducts: 'Keine Produkte entsprechen Ihren Filtern.',
      clearFilters: 'Filter zurücksetzen',
      inStock: 'Auf Lager',
      outOfStock: 'Nicht vorrätig',
    },
    product: {
      backToShop: 'Zurück zum Shop',
      description: 'Beschreibung',
      specifications: 'Spezifikationen',
      ingredients: 'Inhaltsstoffe',
      howToUse: 'Anwendung',
      reviews: 'Bewertungen',
      addToCart: 'In den Warenkorb',
      buyNow: 'Jetzt kaufen',
      inStock: 'Auf Lager',
      outOfStock: 'Ausverkauft',
      quantity: 'Menge',
      relatedProducts: 'Ähnliche Produkte',
    },
    blog: {
      seoTitle: 'Wellness-Journal & Kräuterratgeber',
      seoDescription:
        'Lesen Sie Expertenartikel über Kräuter-Wellness, Naturtees, botanische Hautpflege und ganzheitliche Gesundheit bei Arboveya.',
    },
  },
  fr: {
    locale: 'fr',
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    languageName: 'Français',
    regionLabel: 'France · Belgique · Suisse · Canada',
    seoTitle: 'Arboveya — Bien-être Naturel aux Plantes & Produits Botaniques',
    seoDescription:
      'Découvrez les produits de bien-être à base de plantes, thés bio et compléments botaniques Arboveya. Livraison internationale rapide en France, Belgique, Suisse et au Canada.',
    keywords: [
      'Arboveya',
      'produits bien-être plantes',
      'tisane bio naturelle',
      'compléments botaniques',
      'herboristerie ayurvédique France',
      'soins naturels plantes',
      'bien-être holistique Canada',
    ],
    heroBadge: 'Formulations Botaniques 100% Pures & Éthiques',
    heroTitleLine1: 'La guérison par la',
    heroTitleLine2: 'nature, sublimée',
    heroDescription:
      'Des produits de bien-être à base de plantes élaborés à partir des meilleurs ingrédients de la nature pour un mode de vie sain et équilibré.',
    ctaShop: 'BOUTIQUE',
    ctaLearnMore: 'EN SAVOIR PLUS',
    valueBannerItems: [
      { title: '100% NATUREL', subtitle: 'Ingrédients purs & bio' },
      { title: 'SANS PRODUITS CHIMIQUES', subtitle: 'Formules sûres & saines' },
      { title: 'QUALITÉ PREMIUM', subtitle: 'Normes de qualité élevées' },
      { title: 'LIVRAISON MONDIALE', subtitle: 'Expédition rapide & fiable' },
    ],
    wellnessSectionTitle: 'TROUVER PAR BESOIN DE BIEN-ÊTRE',
    bestSellersTitle: 'MEILLEURES VENTES',
    bestSellerBadge: 'TOP VENTE',
    productTypeSectionTitle: 'PARCOURIR PAR TYPE DE PRODUIT',
    shopAllLabel: 'TOUT VOIR',
    trustBadgeItems: [
      { title: 'INGRÉDIENTS NATURELS', subtitle: 'Purs & Biologiques' },
      { title: 'PRATIQUES DURABLES', subtitle: 'Écoresponsables' },
      { title: 'QUALITÉ ASSURÉE', subtitle: 'Testée & Certifiée' },
      { title: 'FAIT AVEC SOIN', subtitle: 'Pour votre bien-être' },
    ],
    nav: {
      home: 'Accueil',
      shop: 'Boutique',
      blogs: 'Blog',
      about: 'À propos',
      contact: 'Contact',
      signIn: 'Connexion',
      signOut: 'Déconnexion',
    },
    footer: {
      tagline: 'La guérison par la nature, sublimée',
      description:
        'Dédié au bien-être authentique par les plantes, élaboré à partir des récoltes botaniques les plus pures pour revitaliser le corps et l’esprit.',
      explore: 'Explorer',
      wellnessNeeds: 'Besoins Bien-être',
      shop: 'Boutique',
      about: 'À propos',
      blogs: 'Blog',
      privacy: 'Confidentialité',
      terms: 'Conditions générales',
      refund: 'Politique de remboursement',
      contact: 'Contact',
      languagesLabel: 'Livraison internationale & Langues :',
    },
    about: {
      badge: 'Enraciné dans la Nature & le Bien-être',
      title: 'À propos d’Arboveya',
      subtitle:
        'Enraciné dans la nature, inspiré par le bien-être. Nous apportons le pouvoir guérisseur des plantes authentiques dans votre quotidien.',
      ourStory: 'NOTRE HISTOIRE',
      missionTitle: 'Notre Mission',
      missionText: 'Offrir des solutions de bien-être botaniques haut de gamme pour une vie plus saine dans le monde entier.',
      visionTitle: 'Notre Vision',
      visionText: 'Devenir une marque mondiale de confiance dans le bien-être par les plantes.',
      seoTitle: 'À propos — Bien-être Naturel & Héritage Botanique',
      seoDescription:
        'Découvrez la mission d’Arboveya : proposer des produits de bien-être botaniques purs et éthiques en France, Belgique, Suisse, au Canada et dans le monde.',
    },
    contact: {
      badge: 'Support Client & Partenaires',
      title: 'Contacter Arboveya',
      subtitle:
        'Des questions sur nos produits à base de plantes, la livraison en Europe ou au Canada, ou vos commandes ? Notre équipe est à votre écoute.',
      formTitle: 'Envoyer un message',
      nameLabel: 'Nom complet',
      namePlaceholder: 'Votre nom complet',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@exemple.fr',
      subjectLabel: 'Sujet',
      subjectPlaceholder: 'Comment pouvons-nous vous aider ?',
      messageLabel: 'Message',
      messagePlaceholder: 'Écrivez votre message ici...',
      sendButton: 'Envoyer le message',
      sending: 'Envoi en cours...',
      directChannels: 'Canaux de contact directs',
      seoTitle: 'Contact — Service Client & Expédition Internationale',
      seoDescription:
        'Contactez l’équipe Arboveya pour des conseils produits, la livraison en France, Belgique, Suisse et Canada, ou des partenariats.',
    },
    shop: {
      title: 'Boutique Bien-être Botanique',
      subtitle: 'Des formules naturelles pures conçues pour votre vitalité quotidienne.',
      allProducts: 'Tous les produits',
      allWellnessNeeds: 'Tous les besoins',
      categories: 'Catégories',
      wellnessNeed: 'Besoin bien-être',
      searchPlaceholder: 'Rechercher des produits...',
      addToCart: 'Ajouter au panier',
      added: 'Ajouté',
      viewDetails: 'Voir les détails',
      noProducts: 'Aucun produit ne correspond à vos filtres.',
      clearFilters: 'Réinitialiser',
      inStock: 'En stock',
      outOfStock: 'Rupture de stock',
    },
    product: {
      backToShop: 'Retour à la boutique',
      description: 'Description',
      specifications: 'Spécifications',
      ingredients: 'Ingrédients',
      howToUse: 'Conseils d’utilisation',
      reviews: 'Avis',
      addToCart: 'Ajouter au panier',
      buyNow: 'Acheter maintenant',
      inStock: 'En stock',
      outOfStock: 'Épuisé',
      quantity: 'Quantité',
      relatedProducts: 'Produits similaires',
    },
    blog: {
      seoTitle: 'Journal Bien-être & Guides Botaniques',
      seoDescription:
        'Lisez nos articles d’experts sur les plantes médicinales, tisanes bio, soins naturels et nutrition holistique sur Arboveya.',
    },
  },
  es: {
    locale: 'es',
    htmlLang: 'es',
    ogLocale: 'es_ES',
    languageName: 'Español',
    regionLabel: 'España · Europa · Internacional',
    seoTitle: 'Arboveya — Bienestar Herbal Natural y Productos Botánicos',
    seoDescription:
      'Explora productos de bienestar herbal, tés orgánicos y remedios botánicos naturales de Arboveya. Envío internacional rápido a España, Europa, EE. UU. y Canadá.',
    keywords: [
      'Arboveya',
      'productos herbales naturales',
      'té herbal orgánico España',
      'suplementos botánicos',
      'hierbas ayurvédicas',
      'bienestar natural',
      'cuidado de la piel botánico',
    ],
    heroBadge: 'Fórmulas Botánicas 100% Puras y Éticas',
    heroTitleLine1: 'El poder curativo de',
    heroTitleLine2: 'la naturaleza, perfecto',
    heroDescription:
      'Productos premium de bienestar herbal elaborados con los mejores ingredientes de la naturaleza para apoyar un estilo de vida saludable y equilibrado.',
    ctaShop: 'COMPRAR AHORA',
    ctaLearnMore: 'SABER MÁS',
    valueBannerItems: [
      { title: '100% NATURAL', subtitle: 'Ingredientes puros y orgánicos' },
      { title: 'SIN QUÍMICOS', subtitle: 'Fórmulas seguras y limpias' },
      { title: 'CALIDAD PREMIUM', subtitle: 'Máximos estándares de calidad' },
      { title: 'ENVÍO MUNDIAL', subtitle: 'Entrega rápida y confiable' },
    ],
    wellnessSectionTitle: 'BUSCAR POR NECESIDAD DE BIENESTAR',
    bestSellersTitle: 'MÁS VENDIDOS',
    bestSellerBadge: 'TOP VENTAS',
    productTypeSectionTitle: 'COMPRAR POR TIPO DE PRODUCTO',
    shopAllLabel: 'VER TODO',
    trustBadgeItems: [
      { title: 'INGREDIENTES NATURALES', subtitle: 'Puros y Orgánicos' },
      { title: 'PRÁCTICAS SOSTENIBLES', subtitle: 'Ecológicos' },
      { title: 'CALIDAD GARANTIZADA', subtitle: 'Probado y Certificado' },
      { title: 'HECHO CON CUIDADO', subtitle: 'Para tu bienestar' },
    ],
    nav: {
      home: 'Inicio',
      shop: 'Tienda',
      blogs: 'Blog',
      about: 'Nosotros',
      contact: 'Contacto',
      signIn: 'Iniciar sesión',
      signOut: 'Cerrar sesión',
    },
    footer: {
      tagline: 'El poder curativo de la naturaleza, perfecto',
      description:
        'Dedicados al bienestar herbal auténtico, elaborado con las cosechas botánicas más puras para revitalizar mente, cuerpo y vitalidad.',
      explore: 'Explorar',
      wellnessNeeds: 'Bienestar',
      shop: 'Tienda',
      about: 'Nosotros',
      blogs: 'Blog',
      privacy: 'Privacidad',
      terms: 'Términos y condiciones',
      refund: 'Política de reembolso',
      contact: 'Contacto',
      languagesLabel: 'Envío internacional e idiomas:',
    },
    about: {
      badge: 'Arraigados en la Naturaleza y el Bienestar',
      title: 'Sobre Arboveya',
      subtitle:
        'Arraigados en la naturaleza, inspirados en el bienestar. Llevamos el poder curativo de las plantas auténticas a tu vida diaria.',
      ourStory: 'NUESTRA HISTORIA',
      missionTitle: 'Nuestra Misión',
      missionText: 'Ofrecer soluciones de bienestar herbal premium que apoyen estilos de vida más saludables en todo el mundo.',
      visionTitle: 'Nuestra Visión',
      visionText: 'Convertirnos en una marca global de confianza en bienestar herbal.',
      seoTitle: 'Sobre Nosotros — Bienestar Herbal Puro y Herencia Botánica',
      seoDescription:
        'Conoce la misión de Arboveya de llevar productos botánicos y herbales puros y éticos a España, Europa, EE. UU. y todo el mundo.',
    },
    contact: {
      badge: 'Atención al Cliente y Socios',
      title: 'Contactar con Arboveya',
      subtitle:
        '¿Tienes preguntas sobre nuestros productos herbales, envíos internacionales o pedidos? Nuestro equipo está aquí para ayudarte.',
      formTitle: 'Envíanos un mensaje',
      nameLabel: 'Nombre completo',
      namePlaceholder: 'Tu nombre completo',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'tu@ejemplo.es',
      subjectLabel: 'Asunto',
      subjectPlaceholder: '¿Cómo podemos ayudarte?',
      messageLabel: 'Mensaje',
      messagePlaceholder: 'Escribe tu mensaje aquí...',
      sendButton: 'Enviar mensaje',
      sending: 'Enviando...',
      directChannels: 'Canales de contacto directo',
      seoTitle: 'Contacto — Soporte y Envíos Internacionales',
      seoDescription:
        'Contacta con el equipo de Arboveya para asesoramiento, envíos a España y Europa o colaboraciones.',
    },
    shop: {
      title: 'Tienda de Bienestar Herbal',
      subtitle: 'Fórmulas botánicas puras creadas para tu vitalidad y equilibrio diario.',
      allProducts: 'Todos los productos',
      allWellnessNeeds: 'Todas las necesidades',
      categories: 'Categorías',
      wellnessNeed: 'Necesidad de bienestar',
      searchPlaceholder: 'Buscar productos herbales...',
      addToCart: 'Añadir al carrito',
      added: 'Añadido',
      viewDetails: 'Ver detalles',
      noProducts: 'Ningún producto coincide con los filtros.',
      clearFilters: 'Limpiar filtros',
      inStock: 'En stock',
      outOfStock: 'Agotado',
    },
    product: {
      backToShop: 'Volver a la tienda',
      description: 'Descripción',
      specifications: 'Especificaciones',
      ingredients: 'Ingredientes',
      howToUse: 'Modo de uso',
      reviews: 'Reseñas',
      addToCart: 'Añadir al carrito',
      buyNow: 'Comprar ahora',
      inStock: 'En stock',
      outOfStock: 'Agotado',
      quantity: 'Cantidad',
      relatedProducts: 'Productos relacionados',
    },
    blog: {
      seoTitle: 'Diario de Bienestar y Guías Herbales',
      seoDescription:
        'Lee artículos de expertos sobre bienestar herbal, tés naturales, cuidado botánico y nutrición holística en Arboveya.',
    },
  },
  it: {
    locale: 'it',
    htmlLang: 'it',
    ogLocale: 'it_IT',
    languageName: 'Italiano',
    regionLabel: 'Italia · Svizzera · Europa',
    seoTitle: 'Arboveya — Benessere Naturale alle Erbe & Prodotti Botanici',
    seoDescription:
      'Scopri i prodotti naturali alle erbe, tisane biologiche e integratori botanici Arboveya. Spedizione internazionale veloce in Italia, Svizzera e in tutta Europa.',
    keywords: [
      'Arboveya',
      'prodotti naturali erbe',
      'tisane biologiche Italia',
      'integratori botanici naturali',
      'erbe ayurvediche',
      'benessere olistico',
      'cosmesi botanica naturale',
    ],
    heroBadge: 'Formulazioni Botaniche 100% Pure ed Etiche',
    heroTitleLine1: 'La guarigione della',
    heroTitleLine2: 'natura, perfezionata',
    heroDescription:
      'Prodotti premium per il benessere alle erbe creati con i migliori ingredienti della natura per sostenere uno stile di vita sano ed equilibrato.',
    ctaShop: 'ACQUISTA ORA',
    ctaLearnMore: 'SCOPRI DI PIÙ',
    valueBannerItems: [
      { title: '100% NATURALE', subtitle: 'Ingredienti puri e biologici' },
      { title: 'SENZA SOSTANZE CHIMICHE', subtitle: 'Formule sicure e pulite' },
      { title: 'QUALITÀ PREMIUM', subtitle: 'Standard di qualità elevati' },
      { title: 'SPEDIZIONE MONDIALE', subtitle: 'Consegna rapida e affidabile' },
    ],
    wellnessSectionTitle: 'TROVA PRODOTTI PER BENESSERE',
    bestSellersTitle: 'I PIÙ VENDUTI',
    bestSellerBadge: 'PIÙ VENDUTO',
    productTypeSectionTitle: 'ACQUISTA PER TIPO DI PRODOTTO',
    shopAllLabel: 'VEDI TUTTO',
    trustBadgeItems: [
      { title: 'INGREDIENTI NATURALI', subtitle: 'Puri e Biologici' },
      { title: 'PRATICHE SOSTENIBILI', subtitle: 'Eco-compatibili' },
      { title: 'QUALITÀ ASSICURATA', subtitle: 'Testato e Certificato' },
      { title: 'FATTO CON CURA', subtitle: 'Per il tuo benessere' },
    ],
    nav: {
      home: 'Home',
      shop: 'Negozio',
      blogs: 'Blog',
      about: 'Chi siamo',
      contact: 'Contatti',
      signIn: 'Accedi',
      signOut: 'Esci',
    },
    footer: {
      tagline: 'La guarigione della natura, perfezionata',
      description:
        'Dedicato all’autentico benessere erboristico, creato dai raccolti botanici più puri per rigenerare mente, corpo e vitalità.',
      explore: 'Esplora',
      wellnessNeeds: 'Esigenze Benessere',
      shop: 'Negozio',
      about: 'Chi siamo',
      blogs: 'Blog',
      privacy: 'Privacy',
      terms: 'Termini e condizioni',
      refund: 'Politica di rimborso',
      contact: 'Contatti',
      languagesLabel: 'Spedizione internazionale e lingue:',
    },
    about: {
      badge: 'Radicati nella Natura & nel Benessere',
      title: 'Chi è Arboveya',
      subtitle:
        'Radicati nella natura, ispirati dal benessere. Portiamo il potere curativo delle erbe autentiche nella tua vita quotidiana.',
      ourStory: 'LA NOSTRA STORIA',
      missionTitle: 'La Nostra Missione',
      missionText: 'Offrire soluzioni di benessere erboristico di alta qualità per uno stile di vita più sano in tutto il mondo.',
      visionTitle: 'La Nostra Visione',
      visionText: 'Diventare un marchio globale di fiducia nel benessere naturale.',
      seoTitle: 'Chi Siamo — Benessere Naturale alle Erbe & Tradizione Botanica',
      seoDescription:
        'Scopri la missione di Arboveya: portare prodotti botanici puri ed etici in Italia, Svizzera, Europa e in tutto il mondo.',
    },
    contact: {
      badge: 'Supporto Clienti & Partner',
      title: 'Contatta Arboveya',
      subtitle:
        'Hai domande sui nostri prodotti alle erbe, sulla spedizione in Italia e in Europa o sui tuoi ordini? Siamo qui per aiutarti.',
      formTitle: 'Inviaci un messaggio',
      nameLabel: 'Nome completo',
      namePlaceholder: 'Il tuo nome completo',
      emailLabel: 'Indirizzo email',
      emailPlaceholder: 'tu@esempio.it',
      subjectLabel: 'Oggetto',
      subjectPlaceholder: 'Come possiamo aiutarti?',
      messageLabel: 'Messaggio',
      messagePlaceholder: 'Scrivi qui il tuo messaggio...',
      sendButton: 'Invia messaggio',
      sending: 'Invio in corso...',
      directChannels: 'Canali di contatto diretti',
      seoTitle: 'Contatti — Assistenza Clienti & Spedizioni Internazionali',
      seoDescription:
        'Contatta il team Arboveya per consulenza sui prodotti, spedizioni in Italia e in Europa o collaborazioni.',
    },
    shop: {
      title: 'Negozio Benessere Naturale',
      subtitle: 'Formulazioni botaniche pure create per la tua vitalità quotidiana.',
      allProducts: 'Tutti i prodotti',
      allWellnessNeeds: 'Tutte le esigenze',
      categories: 'Categorie',
      wellnessNeed: 'Esigenza benessere',
      searchPlaceholder: 'Cerca prodotti alle erbe...',
      addToCart: 'Aggiungi al carrello',
      added: 'Aggiunto',
      viewDetails: 'Vedi dettagli',
      noProducts: 'Nessun prodotto corrisponde ai filtri selezionati.',
      clearFilters: 'Cancella filtri',
      inStock: 'Disponibile',
      outOfStock: 'Esaurito',
    },
    product: {
      backToShop: 'Torna al negozio',
      description: 'Descrizione',
      specifications: 'Specifiche',
      ingredients: 'Ingredienti',
      howToUse: 'Modalità d’uso',
      reviews: 'Recensioni',
      addToCart: 'Aggiungi al carrello',
      buyNow: 'Acquista ora',
      inStock: 'Disponibile',
      outOfStock: 'Esaurito',
      quantity: 'Quantità',
      relatedProducts: 'Prodotti correlati',
    },
    blog: {
      seoTitle: 'Diario del Benessere & Guide Erboristiche',
      seoDescription:
        'Leggi articoli di esperti su benessere naturale, tisane biologiche, cosmesi botanica e nutrizione olistica su Arboveya.',
    },
  },
  pt: {
    locale: 'pt',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    languageName: 'Português',
    regionLabel: 'Brasil · Portugal · Internacional',
    seoTitle: 'Arboveya — Bem-Estar Herbal Natural e Produtos Botânicos',
    seoDescription:
      'Conheça os produtos naturais de bem-estar herbal, chás orgânicos e suplementos botânicos da Arboveya. Envio internacional para o Brasil, Portugal, Europa, EUA e Canadá.',
    keywords: [
      'Arboveya',
      'produtos naturais ervas',
      'chá herbal orgânico Brasil',
      'suplementos botânicos naturais',
      'ervas ayurvédicas',
      'bem-estar natural',
      'fitoterapia natural',
    ],
    heroBadge: 'Formulações Botânicas 100% Puras e Éticas',
    heroTitleLine1: 'A cura da natureza,',
    heroTitleLine2: 'aperfeiçoada',
    heroDescription:
      'Produtos premium de bem-estar herbal feitos com os melhores ingredientes da natureza para apoiar um estilo de vida saudável e equilibrado.',
    ctaShop: 'COMPRAR AGORA',
    ctaLearnMore: 'SAIBA MAIS',
    valueBannerItems: [
      { title: '100% NATURAL', subtitle: 'Ingredientes puros e orgânicos' },
      { title: 'SEM QUÍMICOS', subtitle: 'Fórmulas seguras e limpas' },
      { title: 'QUALIDADE PREMIUM', subtitle: 'Mais altos padrões de qualidade' },
      { title: 'ENVIO MUNDIAL', subtitle: 'Entrega rápida e confiável' },
    ],
    wellnessSectionTitle: 'ENCONTRAR POR NECESSIDADE DE BEM-ESTAR',
    bestSellersTitle: 'MAIS VENDIDOS',
    bestSellerBadge: 'MAIS VENDIDO',
    productTypeSectionTitle: 'COMPRAR POR TIPO DE PRODUTO',
    shopAllLabel: 'VER TODOS',
    trustBadgeItems: [
      { title: 'INGREDIENTES NATURAIS', subtitle: 'Puros e Orgânicos' },
      { title: 'PRÁTICAS SUSTENTÁVEIS', subtitle: 'Ecológicos' },
      { title: 'QUALIDADE GARANTIDA', subtitle: 'Testado e Certificado' },
      { title: 'FEITO COM CUIDADO', subtitle: 'Para o seu bem-estar' },
    ],
    nav: {
      home: 'Início',
      shop: 'Loja',
      blogs: 'Blog',
      about: 'Sobre nós',
      contact: 'Contato',
      signIn: 'Entrar',
      signOut: 'Sair',
    },
    footer: {
      tagline: 'A cura da natureza, aperfeiçoada',
      description:
        'Dedicada ao autêntico bem-estar herbal, elaborado com as colheitas botânicas mais puras da natureza para revitalizar corpo e mente.',
      explore: 'Explorar',
      wellnessNeeds: 'Bem-Estar',
      shop: 'Loja',
      about: 'Sobre nós',
      blogs: 'Blog',
      privacy: 'Privacidade',
      terms: 'Termos e Condições',
      refund: 'Política de Reembolso',
      contact: 'Contato',
      languagesLabel: 'Envio internacional e idiomas:',
    },
    about: {
      badge: 'Enraizados na Natureza e Bem-Estar',
      title: 'Sobre a Arboveya',
      subtitle:
        'Enraizados na natureza, inspirados pelo bem-estar. Levamos o poder de cura das ervas autênticas para o seu dia a dia.',
      ourStory: 'NOSSA HISTÓRIA',
      missionTitle: 'Nossa Missão',
      missionText: 'Oferecer soluções premium de bem-estar herbal que promovam estilos de vida mais saudáveis no mundo todo.',
      visionTitle: 'Nossa Visão',
      visionText: 'Tornar-se uma marca global de confiança em bem-estar herbal.',
      seoTitle: 'Sobre Nós — Bem-Estar Herbal Puro e Herança Botânica',
      seoDescription:
        'Conheça a missão da Arboveya de levar produtos botânicos puros e éticos para o Brasil, Portugal, Europa, EUA e Canadá.',
    },
    contact: {
      badge: 'Suporte ao Cliente e Parceiros',
      title: 'Fale com a Arboveya',
      subtitle:
        'Tem dúvidas sobre nossos produtos naturais, envio para o Brasil, Portugal ou Europa, ou sobre seus pedidos? Nossa equipe está pronta para ajudar.',
      formTitle: 'Envie uma mensagem',
      nameLabel: 'Nome completo',
      namePlaceholder: 'Seu nome completo',
      emailLabel: 'E-mail',
      emailPlaceholder: 'voce@exemplo.com.br',
      subjectLabel: 'Assunto',
      subjectPlaceholder: 'Como podemos ajudar?',
      messageLabel: 'Mensagem',
      messagePlaceholder: 'Escreva sua mensagem aqui...',
      sendButton: 'Enviar mensagem',
      sending: 'Enviando...',
      directChannels: 'Canais de contato direto',
      seoTitle: 'Contato — Atendimento ao Cliente e Envios Internacionais',
      seoDescription:
        'Entre em contato com a equipe Arboveya para dúvidas sobre produtos, entregas no Brasil, Portugal e Europa ou parcerias.',
    },
    shop: {
      title: 'Loja de Bem-Estar Herbal',
      subtitle: 'Formulações botânicas puras criadas para sua vitalidade e equilíbrio diário.',
      allProducts: 'Todos os produtos',
      allWellnessNeeds: 'Todas as necessidades',
      categories: 'Categorias',
      wellnessNeed: 'Necessidade de bem-estar',
      searchPlaceholder: 'Buscar produtos naturais...',
      addToCart: 'Adicionar ao carrinho',
      added: 'Adicionado',
      viewDetails: 'Ver detalhes',
      noProducts: 'Nenhum produto corresponde aos filtros selecionados.',
      clearFilters: 'Limpar filtros',
      inStock: 'Em estoque',
      outOfStock: 'Esgotado',
    },
    product: {
      backToShop: 'Voltar à loja',
      description: 'Descrição',
      specifications: 'Especificações',
      ingredients: 'Ingredientes',
      howToUse: 'Como usar',
      reviews: 'Avaliações',
      addToCart: 'Adicionar ao carrinho',
      buyNow: 'Comprar agora',
      inStock: 'Em estoque',
      outOfStock: 'Esgotado',
      quantity: 'Quantidade',
      relatedProducts: 'Produtos relacionados',
    },
    blog: {
      seoTitle: 'Jornal de Bem-Estar e Guias Botânicos',
      seoDescription:
        'Leia artigos de especialistas sobre bem-estar herbal, chás orgânicos, cuidados botânicos e nutrição holística na Arboveya.',
    },
  },
};

export function getUiTranslations(locale: AppLocale): UiTranslations {
  return locale === 'en' ? EN_UI : LOCALIZED_CONTENT[locale];
}
