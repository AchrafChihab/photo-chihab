export const SITE = {
  name: "Photo Chihab",
  tagline: "Immortaliser vos moments précieux",
  taglineEn: "Capturing Your Most Precious Moments",
  description:
    "Studio de photographie professionnel à Casablanca, plus de 30 ans d'expérience. Mariages, baptêmes, séminaires, événements, portraits et photographie commerciale au Maroc.",
  descriptionEn:
    "Professional photography studio in Casablanca, Morocco. Specializing in weddings, portraits, events, and commercial photography.",
  url: "https://photo-chihab.ashrafchihab.com",
  phone: "+212 6 61 66 88 31",
  email: "contact@photosmariage.ma",
  address: "Casablanca, Maroc",
  city: "Casablanca",
  country: "Morocco",
  locale: "fr-MA",
  social: {
    instagram: "https://instagram.com/photosmariage",
    facebook: "https://facebook.com/photosmariage",
    whatsapp: "https://wa.me/212661668831",
  },
} as const;

export const SERVICES = [
  {
    id: "mariage",
    slug: "mariage",
    title: "Mariage",
    titleEn: "Wedding Photography",
    icon: "Heart",
    shortDesc:
      "Chaque regard, chaque sourire, chaque larme de joie — capturés pour l'éternité.",
    description:
      "Votre jour J mérite une couverture photographique parfaite. De la préparation jusqu'à la fête, nous immortalisons chaque instant précieux de votre mariage au Maroc.",
    features: [
      "Couverture complète de la journée",
      "Séance engagement offerte",
      "Retouche professionnelle",
      "Livraison galerie privée en ligne",
      "Album photo de luxe disponible",
      "Photographe dédié + assistant",
    ],
    imagePrompt:
      "Elegant Moroccan wedding couple in traditional white kaftan and suit, golden hour light, Casablanca riad garden, romantic bokeh, photojournalistic style, warm tones, professional photography",
  },
  {
    id: "portrait",
    slug: "portrait-famille",
    title: "Portrait & Famille",
    titleEn: "Portrait & Family",
    icon: "Users",
    shortDesc:
      "Des portraits authentiques qui racontent votre histoire.",
    description:
      "Séances portraits individuels, couple ou famille en studio ou en extérieur à Casablanca. Des photos naturelles et intemporelles qui capturent votre vraie personnalité.",
    features: [
      "Studio équipé professionnel",
      "Séances extérieur / plage",
      "Conseil tenue vestimentaire",
      "Retouche peau experte",
      "Photos imprimées disponibles",
      "Mini sessions familles",
    ],
    imagePrompt:
      "Beautiful Moroccan family portrait, natural light, outdoor park in Casablanca, parents with two children, warm smiles, lifestyle photography, clean minimalist background, editorial style",
  },
  {
    id: "commercial",
    slug: "commercial-produit",
    title: "Commercial & Produit",
    titleEn: "Commercial & Product",
    icon: "Briefcase",
    shortDesc:
      "Des images percutantes pour booster votre marque.",
    description:
      "Photographie commerciale, publicité et produit pour les entreprises au Maroc. Des visuels professionnels qui valorisent votre marque et augmentent vos ventes.",
    features: [
      "Photo produit e-commerce",
      "Shooting publicitaire",
      "Photographie de mode",
      "Photo corporate / équipe",
      "Shooting immobilier",
      "Rapport commercial détaillé",
    ],
    imagePrompt:
      "Professional product photography flat lay, luxury Moroccan argan oil cosmetics, marble background, minimalist styling, studio lighting, clean white background, commercial photography",
  },
  {
    id: "evenements",
    slug: "evenements",
    title: "Événements",
    titleEn: "Events & Corporate",
    icon: "Calendar",
    shortDesc:
      "Vos événements professionnels et privés capturés avec précision.",
    description:
      "Couverture photographique professionnelle de vos séminaires, conférences, galas, baptêmes, anniversaires et concerts à Casablanca et partout au Maroc.",
    features: [
      "Événements corporate",
      "Conférences & séminaires",
      "Galas & soirées privées",
      "Baptêmes & anniversaires",
      "Concerts & spectacles",
      "Livraison express 48h",
    ],
    imagePrompt:
      "Professional corporate event photography, business conference in modern Casablanca hotel, speakers at podium, audience, dynamic composition, documentary photography style, clean editorial look",
  },
] as const;

export const TESTIMONIALS = [
  {
    name: "Fatima & Mehdi",
    service: "Mariage à Casablanca",
    text: "Photo Chihab a su capturer chaque moment magique de notre mariage. Les photos sont époustouflantes, naturelles et remplies d’émotion. Nous les recommandons vivement !",
  },
  {
    name: "Nadia El Amrani",
    service: "Portrait de famille",
    text: "Séance famille absolument parfaite ! L’équipe était professionnelle, patiente avec nos enfants et les résultats dépassent toutes nos attentes. Des souvenirs impérissables.",
  },
  {
    name: "Yasmine Benali",
    service: "Événement",
    text: "Gala d’anniversaire couvert de main de maître. Chaque instant était immortalisé sans que les invités se sentent gênés. Un travail discret et professionnel.",
  },
  {
    name: "Entreprise LEAR Morocco",
    service: "Commercial",
    text: "Collaboration excellente pour notre shooting corporate. Photos livrées dans les délais, qualité irréprochable. Notre équipe marketing est ravie du résultat.",
  },
] as const;

export const FAQ = [
  {
    question: "Combien de temps à l’avance faut-il réserver ?",
    answer:
      "Pour les mariages, nous recommandons de réserver 6 à 12 mois à l’avance pour garantir votre date. Pour les portraits et les événements, 2 à 4 semaines suffisent généralement.",
  },
  {
    question: "Quand recevons-nous les photos ?",
    answer:
      "Pour un mariage, la galerie complète est livrée sous 4 à 6 semaines. Pour un portrait, sous 1 à 2 semaines. Les événements d’entreprise bénéficient d’une livraison express sous 48 h.",
  },
  {
    question: "Photographiez-vous dans tout le Maroc ?",
    answer:
      "Oui. Nous sommes basés à Casablanca et nous couvrons tout le pays : Marrakech, Rabat, Fès, Tanger, Agadir, Essaouira et d’autres villes encore. Des frais de déplacement peuvent s’appliquer.",
  },
  {
    question: "La retouche est-elle comprise ?",
    answer:
      "Oui, toutes nos photos sont retouchées : couleurs, exposition et, pour les portraits, une retouche de peau qui reste naturelle.",
  },
  {
    question: "Comment se passe la réservation ?",
    answer:
      "Vous nous écrivez par le formulaire ou sur WhatsApp. Nous nous parlons lors d’un appel gratuit, puis vous recevez un devis personnalisé. La date est confirmée à la signature du contrat, avec un acompte de 30 %.",
  },
  {
    question: "Faites-vous aussi de la vidéo ?",
    answer:
      "Oui, nous proposons des formules photo et vidéo pour les mariages et les événements. Écrivez-nous pour un devis personnalisé.",
  },
] as const;

export const PRICING_PACKAGES = [
  {
    id: "essentiel",
    name: "Essentiel",
    summary:
      "Portraits et petits événements. 4 heures, un photographe, 100 photos retouchées.",
    description: "Parfait pour les petits événements et mini séances",
    features: [
      "4 heures de couverture",
      "1 photographe",
      "100 photos retouchées",
      "Galerie privée en ligne",
      "Livraison sous 2 semaines",
    ],
  },
  {
    id: "mariage-premium",
    name: "Mariage Premium",
    summary:
      "La journée complète, 10 heures. Deux photographes, plus de 300 photos retouchées et un album 30 x 30 cm.",
    description: "Notre formule la plus populaire pour les mariages",
    features: [
      "Journée complète (10h)",
      "2 photographes",
      "Séance engagement offerte",
      "Plus de 300 photos retouchées",
      "Galerie privée en ligne",
      "1 album 30x30 cm",
      "Livraison sous 6 semaines",
    ],
  },
  {
    id: "sur-mesure",
    name: "Luxe et sur mesure",
    summary:
      "Une équipe complète, photo et vidéo, sans limite de durée, avec un album conçu pour vous.",
    description: "Pour les projets d'exception, sans compromis",
    features: [
      "Durée illimitée",
      "Équipe complète",
      "Préproduction incluse",
      "Photos & vidéo",
      "Album luxe sur mesure",
      "Impression fine art",
      "Accompagnement personnalisé",
    ],
  },
] as const;
