import { SITE } from "@/lib/constants";

/** French is the reference: ar.tsx and en.tsx must have the same shape. */
export const fr = {
  htmlLang: "fr-MA",
  og: "fr_MA",
  dir: "ltr" as "ltr" | "rtl",
  dates: "fr-FR",
  siteTitle: "Photo Chihab, photographe professionnel à Casablanca",
  siteDescription:
    "Studio de photographie professionnel à Casablanca, plus de 30 ans d'expérience. Mariages, baptêmes, séminaires, événements, portraits et photographie commerciale au Maroc.",
  skip: "Aller au contenu",
  book: "Réserver une date",
  write: "Écrire sur WhatsApp",
  address: SITE.address as string,

  meta: {
    "/": {
      title: "Photographe à Casablanca depuis plus de 30 ans, mariages et événements",
      description:
        "Studio de photographie à Casablanca, plus de 30 ans d’expérience. Mariages, baptêmes, séminaires, événements, portraits et photographie commerciale partout au Maroc.",
    },
    "/services": {
      title: "Nos services : mariage, portrait, commercial, événements",
      description:
        "Découvrez tous nos services photographiques à Casablanca : mariage, portrait famille, photographie commerciale et événementielle au Maroc.",
    },
    "/portfolio": {
      title: "Portfolio : mariages, portraits et événements",
      description: "Photos de mariage, portraits, produits et événements par un studio de Casablanca qui a plus de 30 ans d’expérience.",
    },
    "/pricing": {
      title: "Formules de photographie de mariage à Casablanca, sur devis",
      description:
        "Nos formules de photographie à Casablanca : mariage, portrait, commercial et événements. Chaque projet reçoit un devis personnalisé gratuit.",
    },
    "/about": {
      title: "À propos : photographe professionnel à Casablanca",
      description:
        "Découvrez l’équipe de Photo Chihab, photographes à Casablanca avec plus de 30 ans d’expérience en mariages, baptêmes, séminaires, événements, portraits et photographie commerciale au Maroc.",
    },
    "/blog": {
      title: "Conseils de photographes",
      description: "Mariage, portrait de famille, photo d’entreprise : les conseils d’un studio de Casablanca. Articles bientôt en ligne.",
    },
    "/contact": {
      title: "Contact et réservation",
      description: "Réservez votre date auprès d’un studio photo de Casablanca : formulaire envoyé par WhatsApp, téléphone et e-mail.",
    },
  },

  nav: {
    label: "Navigation principale",
    menu: "Menu",
    languages: "Langue",
    // Full label, and the short one for narrow computers.
    clients: ["Espace client", "Client"],
    admin: ["Espace admin", "Admin"],
    services: "Services",
    portfolio: "Portfolio",
    pricing: "Formules",
    about: "À propos",
    blog: "Blog",
    contact: "Contact",
  },
  footer: {
    line: <>Photographes à Casablanca<br />depuis plus de trente ans.</>,
    credit: "Site créé par",
  },

  whatsapp: {
    other: "Bonjour, je suis intéressé(e) par une séance photo.",
    "/": "Bonjour, je suis intéressé(e) par un mariage ou un événement à photographier. Date : ",
    "/services": "Bonjour, je voudrais des informations sur vos services photo.",
    "/portfolio": "Bonjour, j’ai vu votre portfolio et je voudrais des informations.",
    "/pricing": "Bonjour, je voudrais un devis. Type de projet, date et ville : ",
    mariage: (city: string) => `Bonjour, je suis intéressé(e) par un photographe de mariage à ${city}. Date : `,
    evenement: (city: string) => `Bonjour, je cherche un photographe pour un événement à ${city}. Date : `,
  },

  cta: {
    title: <>Votre date <em><span className="whitespace-nowrap">est-elle</span> encore libre&nbsp;?</em></>,
    text: <>Pour un mariage, mieux vaut réserver 6 à 12 mois à l’avance. <span className="whitespace-nowrap">Donnez-nous</span> la date et la ville, nous vous répondons avec un devis.</>,
  },

  hero: {
    label: "Accueil",
    title: ["Vos plus beaux jours,", "gardés pour toujours"],
    sub: "Photographe à Casablanca depuis plus de trente ans, pour vos mariages, baptêmes, séminaires et événements.",
    portfolio: "Voir le portfolio",
    play: "Lancer le défilement des photos",
    pause: "Mettre le défilement en pause",
  },

  home: {
    studioTitle: <>Trente ans de photographie, <em>et toujours la <span className="souligne" data-r="">même émotion</span></em></>,
    studioText: "Mariages, baptêmes, séminaires, soirées : nous savons où nous placer pour ne rien manquer, et comment nous faire oublier. Vous vivez le moment, nous gardons les regards et les rires.",
    studioLink: "Faire connaissance avec le studio",
    studioAlts: ["Les mains des mariés ornées de henné et leurs alliances, en noir et blanc", "Arche fleurie drapée de voile"],
    weddingTitle: <>Toute la journée, <em>sans vous la voler</em></>,
    weddingText: "Des préparatifs à la fête, notre équipe suit votre mariage. La séance engagement est offerte, les images sont retouchées, puis livrées dans une galerie privée.",
    weddingLink: "La formule mariage",
    othersLabel: "Autres services",
    others: [
      { title: "Portrait et famille", text: "En studio, en extérieur ou à la plage. Nous vous conseillons aussi sur les tenues.", link: "Les séances portrait" },
      { title: "Commercial et produit", text: "Produits, mode, équipes et immobilier, pour les entreprises du Maroc.", link: "La photo d’entreprise" },
      { title: "Événements", text: "Séminaires, conférences, baptêmes, anniversaires et galas, avec une livraison express sous 48 h.", link: "Les reportages d’événement" },
    ],
    wallTitle: <>Les grands moments, <em>et ceux <span className="souligne" data-r="">d’à côté</span></em></>,
    wall: ["Le lâcher de ballons, au bord de la piscine.", "La table, le thé et les bougies, avant les invités.", "Les escarpins, devant la chapelle."],
    reviewsLabel: "Avis de clients",
    quote: (text: string) => `«\u00a0${text}\u00a0»`,
    reviews: [
      { name: "Fatima & Mehdi", service: "Mariage à Casablanca", text: "Photo Chihab a su capturer chaque moment magique de notre mariage. Les photos sont époustouflantes, naturelles et remplies d’émotion. Nous les recommandons vivement !" },
      { name: "Nadia El Amrani", service: "Portrait de famille", text: "Séance famille absolument parfaite ! L’équipe était professionnelle, patiente avec nos enfants et les résultats dépassent toutes nos attentes. Des souvenirs impérissables." },
      { name: "Yasmine Benali", service: "Événement", text: "Gala d’anniversaire couvert de main de maître. Chaque instant était immortalisé sans que les invités se sentent gênés. Un travail discret et professionnel." },
      { name: "Entreprise LEAR Morocco", service: "Commercial", text: "Collaboration excellente pour notre shooting corporate. Photos livrées dans les délais, qualité irréprochable. Notre équipe marketing est ravie du résultat." },
    ],
    packagesTitle: <>À chaque projet, <em>son propre devis</em></>,
    packagesLink: "Comparer les formules en détail",
  },

  services: {
    title: ["Quatre métiers,", "un même regard"],
    intro: "Mariage, portrait, commercial, événements\u00a0: plus de trente ans d’expérience dans chaque image.",
    label: "Les quatre services",
    alts: { desk: "Bureaux ouverts sous un plafond en bois, avec des personnes à leurs postes et un canapé en cuir" },
    list: [
      {
        slug: "mariage",
        title: "Mariage",
        description: "Votre jour J mérite une couverture photographique parfaite. De la préparation jusqu'à la fête, nous immortalisons chaque instant précieux de votre mariage au Maroc.",
        features: ["Couverture complète de la journée", "Séance engagement offerte", "Retouche professionnelle", "Livraison galerie privée en ligne", "Album photo de luxe disponible", "Photographe dédié + assistant"],
      },
      {
        slug: "portrait-famille",
        title: "Portrait & Famille",
        description: "Séances portraits individuels, couple ou famille en studio ou en extérieur à Casablanca. Des photos naturelles et intemporelles qui capturent votre vraie personnalité.",
        features: ["Studio équipé professionnel", "Séances extérieur / plage", "Conseil tenue vestimentaire", "Retouche peau experte", "Photos imprimées disponibles", "Mini sessions familles"],
      },
      {
        slug: "commercial-produit",
        title: "Commercial & Produit",
        description: "Photographie commerciale, publicité et produit pour les entreprises au Maroc. Des visuels professionnels qui valorisent votre marque et augmentent vos ventes.",
        features: ["Photo produit e-commerce", "Shooting publicitaire", "Photographie de mode", "Photo corporate / équipe", "Shooting immobilier", "Rapport commercial détaillé"],
      },
      {
        slug: "evenements",
        title: "Événements",
        description: "Couverture photographique professionnelle de vos séminaires, conférences, galas, baptêmes, anniversaires et concerts à Casablanca et partout au Maroc.",
        features: ["Événements corporate", "Conférences & séminaires", "Galas & soirées privées", "Baptêmes & anniversaires", "Concerts & spectacles", "Livraison express 48h"],
      },
    ],
  },

  portfolio: {
    title: ["Ce que nous", "avons vu"],
    intro: "Mariages, portraits, produits et événements, avec plus de trente ans d’expérience derrière l’appareil.",
    ui: {
      gallery: "Galerie",
      filter: "Filtrer les photos",
      filters: { all: "Tout", wedding: "Mariage", portrait: "Portrait", commercial: "Commercial", event: "Événements" },
      count: "Photos affichées :",
      enlarge: "Agrandir :",
      enlarged: "Photo agrandie",
      close: "Fermer",
      previous: "Photo précédente",
      next: "Photo suivante",
    },
    stories: {
      label: "Séries choisies",
      title: "En séquence",
      count: "images",
      items: [
        {
          id: "mariage-riad",
          title: "Un mariage au riad",
          subtitle: "Jardin, henné, table aux bougies et cour éclairée aux lanternes.",
          photos: [1, 2, 9, 8],
        },
        {
          id: "seminaire-casa",
          title: "Séminaire à Casablanca",
          subtitle: "Plénière, scène et prises de parole.",
          photos: [12, 11],
        },
        {
          id: "lumiere-cote",
          title: "Lumière sur la côte",
          subtitle: "Famille face à l’Atlantique et portrait en studio.",
          photos: [5, 6],
        },
      ],
    },
    // Same order as PHOTOS in lib/photos.ts: [alt, caption].
    photos: [
      ["Des mariés de dos lâchent une grappe de ballons blancs au bord d’une piscine, devant leurs invités et des ballons rouges", "Le lâcher de ballons, au bord de la piscine."],
      ["Une mariée en caftan blanc brodé et son marié marchent en riant sur l’herbe d’un jardin de Marrakech, devant un palmier et un mur ocre", "Quelques pas à deux, sous le palmier."],
      ["Les mains des mariés, celle de la mariée ornée de henné fassi avec leurs alliances, posées sur un bouquet de roses pêche et de fleur d’oranger", "Le henné et les alliances, sur le bouquet."],
      ["Des mariés s’embrassent sous une pluie de pétales, entourés de leurs proches", "La sortie sous les pétales."],
      ["Arche en bois drapée d’un voile ivoire et ornée d’un bouquet de roses, devant un ciel couvert", "L’arche, avant la cérémonie."],
      ["Une famille marocaine marche et rit au coucher du soleil sur une promenade bordée de palmiers face à l’Atlantique à Casablanca, les enfants courant après un ballon", "La famille, face à l’océan."],
      ["Portrait en studio d’une jeune femme marocaine en blazer en lin ivoire, sur un fond en enduit beige rosé", "Portrait en studio, lumière douce."],
      ["Une paire d’escarpins de mariée ornés de strass, devant une chapelle blanche", "Les souliers de la mariée."],
      ["Des mariés marocains dans un riad éclairé aux lanternes à la tombée de la nuit, la mariée en takchita ivoire brodée d’or tenant un bouquet de jasmin et de roses", "Dans la cour du riad, aux lanternes."],
      ["Table de réception marocaine éclairée aux bougies, avec théière en argent, verres dorés, cornes de gazelle, briouates et roses", "La table et le thé, avant les invités."],
      ["Pinceaux, poudres et rouges à lèvres alignés sur un fond noir", "Maquillage, composé à plat."],
      ["Un micro en gros plan devant le public flou d’une salle éclairée", "Le micro, avant la prise de parole."],
      ["Un intervenant marocain prend la parole sur scène devant un public de professionnels lors d’un séminaire dans une salle boisée de Casablanca ornée de moucharabiehs lumineux", "Le séminaire, à Casablanca."],
    ],
  },

  pricing: {
    title: ["À chaque projet,", "son propre devis"],
    intro: "Trois formules comme point de départ. Le prix dépend de votre date, du lieu et de vos envies.",
    ask: "Demander un devis",
    terms: "La date est confirmée à la signature du contrat, avec un acompte de 30\u00a0%. Des frais de déplacement peuvent s’appliquer hors de Casablanca, selon la distance.",
    builder: {
      title: <>Composer votre <em>demande</em></>,
      intro: "Choisissez votre événement et vos options. Votre message se prépare automatiquement pour WhatsApp.",
      eventLabel: "Type d’événement",
      events: ["Mariage", "Soirée henné", "Baptême / Sbou'", "Séminaire / Corporate", "Portrait & famille", "Commercial & produit"],
      optionsLabel: "Options souhaitées",
      options: ["Photo & vidéo", "2ᵉ photographe", "Drone", "Album luxe 30×30", "Séance engagement", "Livraison express 48 h"],
      cityLabel: "Ville",
      cities: ["Casablanca", "Marrakech", "Rabat", "Fès", "Tanger", "Agadir", "Essaouira", "Autre ville"],
      dateLabel: "Date envisagée (facultatif)",
      previewLabel: "Aperçu du message WhatsApp",
      send: "Envoyer ma demande sur WhatsApp",
      hello: `Bonjour ${SITE.name}, je souhaite un devis personnalisé :`,
      fields: { event: "Événement", city: "Ville", date: "Date", options: "Options" },
      closing: "Pouvez-vous me confirmer votre disponibilité ?",
    },
    packages: [
      {
        id: "essentiel",
        name: "Essentiel",
        summary: "Portraits et petits événements. 4 heures, un photographe, 100 photos retouchées.",
        description: "Parfait pour les petits événements et mini séances.",
        features: ["4 heures de couverture", "1 photographe", "100 photos retouchées", "Galerie privée en ligne", "Livraison sous 2 semaines"],
      },
      {
        id: "mariage-premium",
        name: "Mariage Premium",
        summary: "La journée complète, 10 heures. Deux photographes, plus de 300 photos retouchées et un album 30 x 30 cm.",
        description: "Notre formule la plus populaire pour les mariages.",
        features: ["Journée complète (10h)", "2 photographes", "Séance engagement offerte", "Plus de 300 photos retouchées", "Galerie privée en ligne", "1 album 30x30 cm", "Livraison sous 6 semaines"],
      },
      {
        id: "sur-mesure",
        name: "Luxe et sur mesure",
        summary: "Une équipe complète, photo et vidéo, sans limite de durée, avec un album conçu pour vous.",
        description: "Pour les projets d’exception, sans compromis.",
        features: ["Durée illimitée", "Équipe complète", "Préproduction incluse", "Photos & vidéo", "Album luxe sur mesure", "Impression fine art", "Accompagnement personnalisé"],
      },
    ],
  },

  faq: {
    title: "Avant de nous écrire",
    list: [
      ["Combien de temps à l’avance faut-il réserver ?", "Pour les mariages, nous recommandons de réserver 6 à 12 mois à l’avance pour garantir votre date. Pour les portraits et les événements, 2 à 4 semaines suffisent généralement."],
      ["Quand recevons-nous les photos ?", "Pour un mariage, la galerie complète est livrée sous 4 à 6 semaines. Pour un portrait, sous 1 à 2 semaines. Les événements d’entreprise bénéficient d’une livraison express sous 48 h."],
      ["Photographiez-vous dans tout le Maroc ?", "Oui. Nous sommes basés à Casablanca et nous couvrons tout le pays : Marrakech, Rabat, Fès, Tanger, Agadir, Essaouira et d’autres villes encore. Des frais de déplacement peuvent s’appliquer."],
      ["La retouche est-elle comprise ?", "Oui, toutes nos photos sont retouchées : couleurs, exposition et, pour les portraits, une retouche de peau qui reste naturelle."],
      ["Comment se passe la réservation ?", "Vous nous écrivez par le formulaire ou sur WhatsApp. Nous nous parlons lors d’un appel gratuit, puis vous recevez un devis personnalisé. La date est confirmée à la signature du contrat, avec un acompte de 30 %."],
      ["Faites-vous aussi de la vidéo ?", "Oui, nous proposons des formules photo et vidéo pour les mariages et les événements. Écrivez-nous pour un devis personnalisé."],
    ],
  },

  about: {
    title: ["Plus de trente ans", "derrière l’appareil"],
    intro: "Un studio de Casablanca pour les mariages, les portraits, les événements et les entreprises.",
    statement: ["Nous n’imposons pas la pose. Nous observons, nous anticipons,", "et les photos vous ressemblent."],
    gearAlt: "Un boîtier Sony monté d’un objectif Canon et deux autres objectifs, posés sur une table sombre",
    band: "Mariages, baptêmes, séminaires et événements, partout au Maroc.",
    valuesTitle: "Ce qui nous distingue",
    values: [
      ["Passion du détail", "Chaque cadrage, chaque lumière, chaque instant est soigneusement choisi pour créer des images durables."],
      ["Relation humaine", "Nous mettons à l’aise chaque client pour des photos authentiques et naturelles, jamais forcées."],
      ["Excellence technique", "Équipement professionnel haut de gamme et maîtrise technique pour des résultats impeccables."],
      ["Maroc profond", "Connaissance parfaite des lieux et de la culture marocaine pour des décors authentiques et magnifiques."],
    ],
    cameraAlt: "Une main lève un appareil photo Canon vers le ciel, le soleil perçant sous l’objectif",
    countryTitle: "De Tanger à Agadir, de Marrakech à Fès",
    countryText: "Basés à Casablanca, nous couvrons tout le Maroc avec la même rigueur et la même passion.",
  },

  blog: {
    title: ["Conseils de", "photographes"],
    intro: "Mariage, famille, entreprise : ce qu’il est utile de savoir avant une séance.",
    soon: "Bientôt en ligne",
    posts: [
      ["Comment choisir son photographe de mariage au Maroc\u00a0?", "Les critères essentiels pour choisir le bon photographe pour votre grand jour\u00a0: style, portfolio, budget et affinité."],
      ["Les 10 meilleurs spots photos à Casablanca", "De la mosquée Hassan II à la Corniche, les lieux incontournables pour vos séances photo à Casablanca."],
      ["Comment préparer votre séance portrait en famille\u00a0?", "Tenues, lieu, heure idéale\u00a0: tout ce qu’il faut savoir pour réussir votre séance photo en famille."],
      ["Pourquoi la photographie commerciale compte pour votre entreprise", "Des visuels professionnels renforcent la crédibilité et les ventes. Voici pourquoi investir dans la photo d’entreprise."],
    ],
  },

  contact: {
    title: [<>Votre date <span className="d-un-trait">est-elle</span></>, <>encore libre&nbsp;?</>],
    intro: "Dites-nous la date et la ville. Nous vous répondons avec un devis.",
    label: "Coordonnées",
    hours: "Du lundi au samedi, de 9\u00a0h à 19\u00a0h.",
    nextTitle: "Et ensuite",
    next: ["Nous nous parlons lors d’un appel gratuit.", "Vous recevez un devis personnalisé.", "La date est confirmée à la signature du contrat, avec un acompte de 30\u00a0%."],
    form: {
      name: "Nom complet",
      email: "E-mail (facultatif)",
      phone: "Téléphone (facultatif)",
      city: "Ville (facultatif)",
      service: "Service souhaité (facultatif)",
      choose: "Choisir un service",
      options: ["Mariage", "Baptême", "Séminaire", "Autre événement", "Portrait et famille", "Commercial et produit", "Autre"],
      date: "Date de l’événement (facultatif)",
      message: "Message",
      send: "Envoyer sur WhatsApp",
      errors: {
        name: "Indiquez votre nom.",
        email: "Vérifiez l’adresse e-mail, par exemple nom@domaine.ma.",
        dateIncomplete: "Complétez la date, ou laissez le champ vide.",
        datePast: "Choisissez une date à partir d’aujourd’hui.",
        message: "Écrivez votre message.",
      },
      // What the message says in WhatsApp.
      hello: `Bonjour ${SITE.name},`,
      labels: { name: "Nom", email: "E-mail", phone: "Téléphone", city: "Ville", service: "Service", date: "Date", message: "Message" },
      doneTitle: "Votre message est prêt dans WhatsApp",
      doneText: "WhatsApp s’est ouvert avec votre demande déjà écrite. Elle n’est pas encore partie\u00a0: appuyez sur Envoyer dans WhatsApp.",
      reopen: "Rien ne s’est ouvert\u00a0? Ouvrir WhatsApp",
      back: "Revenir au formulaire",
    },
  },

  city: {
    mariage: { h1: "Photographe de mariage", title: (city: string) => `Photographe de mariage à ${city}`, link: "Voir la formule mariage" },
    evenement: { h1: "Photographe d’événement", title: (city: string) => `Photographe d’événement et de séminaire à ${city}`, link: "Voir le service événements" },
    in: (city: string) => `à ${city}`,
    travel: "Nous partons de Casablanca. Les frais de déplacement éventuels figurent dans votre devis.",
    othersTitle: "Dans les autres villes",
    pages: {
      "photographe-mariage-casablanca": {
        city: "Casablanca",
        intro: "Casablanca est notre ville. Aucun frais de déplacement, et la lumière de l’océan à quelques minutes du studio.",
        tips: [
          ["L’océan en fin de journée", "Le soleil se couche sur l’Atlantique. Sur la Corniche, la dernière heure donne une lumière dorée et douce pour les visages."],
          ["L’esplanade de la mosquée Hassan II", "De grandes lignes claires et beaucoup d’espace. Mieux vaut y passer tôt, avant les visiteurs."],
          ["Un centre-ville Art déco", "Les façades blanches vont bien à quelques portraits en marchant, loin des décors attendus."],
        ],
      },
      "photographe-mariage-marrakech": {
        city: "Marrakech",
        intro: "Riad, palais ou campement à Agafay : à Marrakech, chaque lieu demande une lumière différente, et cela se prépare.",
        tips: [
          ["Éviter le soleil de midi", "De mai à septembre, la lumière est dure et la chaleur forte. Placez les photos de couple tôt le matin ou juste avant le coucher du soleil."],
          ["Les préparatifs dans un riad", "Les patios sont étroits et la lumière tombe d’en haut. Une chambre avec une fenêtre ou une porte sur le patio change tout."],
          ["Remparts, Palmeraie ou Agafay", "Les remparts ocre s’éclairent en fin d’après-midi. Pour Agafay, comptez le trajet depuis la ville dans le programme."],
        ],
      },
      "photographe-mariage-rabat": {
        city: "Rabat",
        intro: "Une capitale calme, entre l’océan et le Bouregreg, à une heure de route environ de notre studio.",
        tips: [
          ["La kasbah des Oudayas", "Murs blancs et bleus, jardin et vue sur l’estuaire. Les ruelles sont étroites : venez à deux, sans tout le cortège."],
          ["Les colonnes de la tour Hassan", "L’esplanade donne de grandes perspectives. Le matin, elle est plus calme et la lumière plus douce."],
          ["Demander les autorisations tôt", "Certains monuments en exigent une pour une séance avec du matériel. Dites-nous vos envies dès la réservation."],
        ],
      },
      "photographe-mariage-fes": {
        city: "Fès",
        intro: "La médina de Fès est inscrite au patrimoine mondial et se parcourt à pied. Un mariage s’y organise avec un peu d’avance.",
        tips: [
          ["À pied dans la médina", "Les voitures n’y entrent pas. Gardez du temps entre le riad et la salle, surtout en tenue de cérémonie."],
          ["Zelliges, plâtre et cèdre", "Les intérieurs sont riches et souvent sombres. Laissez les lampes allumées : elles font l’ambiance des photos."],
          ["La vue depuis les tombeaux mérinides", "Au-dessus de la ville, c’est l’endroit du coucher de soleil, avec toute la médina derrière vous."],
        ],
      },
      "photographe-mariage-tanger": {
        city: "Tanger",
        intro: "Entre Méditerranée et Atlantique, la lumière de Tanger change vite. Mieux vaut un plan abrité en cas de vent.",
        tips: [
          ["Prévoir le vent d’est", "Il souffle parfois fort. Pour le voile et la coiffure, choisissez une cour abritée avant d’aller à la plage."],
          ["Le cap Spartel", "À l’ouest de la ville, le soleil descend dans l’océan. Comptez une demi-heure de route."],
          ["La kasbah et le détroit", "Des murs clairs, des terrasses et la mer en contrebas. Par temps clair, on voit l’Espagne."],
        ],
      },
      "photographe-mariage-agadir": {
        city: "Agadir",
        intro: "Une longue baie, du soleil presque toute l’année et de l’espace : Agadir se prête aux mariages face à la mer.",
        tips: [
          ["Une cérémonie sur la plage", "Le sable renvoie la lumière sur les visages. En milieu de journée, un voile d’ombre évite les yeux plissés."],
          ["Trente minutes avant le dîner", "Le soleil se couche du côté de l’océan. Gardez une demi-heure à deux à ce moment-là, les invités attendront."],
          ["La colline d’Agadir Oufella", "Depuis l’ancienne kasbah, on voit toute la baie. L’endroit est venté : une étole est utile."],
        ],
      },
      "photographe-mariage-essaouira": {
        city: "Essaouira",
        intro: "Une médina blanche et bleue, des remparts sur l’océan et du vent : Essaouira donne des photos vivantes, si on s’y prépare.",
        tips: [
          ["Faire avec le vent", "Il souffle surtout l’été, l’après-midi. Un voile court ou bien fixé tient mieux, et le matin est plus calme."],
          ["Les remparts au coucher du soleil", "La sqala donne sur les vagues. Il y a souvent du monde : on s’écarte un peu pour rester à deux."],
          ["Une courte marche dans la médina", "Murs blancs, portes bleues, rues sans voitures. Vingt minutes suffisent pour une série de portraits."],
        ],
      },
      "photographe-evenement-casablanca": {
        city: "Casablanca",
        intro: "Séminaires, conférences, lancements et soirées d’entreprise, par un studio installé à Casablanca. Livraison express sous 48 h.",
        tips: [
          ["Envoyez-nous le programme", "Avec les horaires et le nom des intervenants, nous savons où nous placer à chaque moment."],
          ["Pensez à la lumière de la scène", "Un visage éclairé de face vaut mieux qu’un écran très lumineux derrière l’orateur. Un essai avant l’ouverture suffit."],
          ["Profitez-en pour l’équipe", "Un coin calme et quelques minutes par groupe permettent de faire les portraits d’équipe le même jour."],
        ],
      },
      "photographe-evenement-marrakech": {
        city: "Marrakech",
        intro: "Congrès, conventions et voyages d’entreprise à Marrakech, de la plénière au dîner, avec une livraison express sous 48 h.",
        tips: [
          ["Plusieurs lieux, un seul horaire", "Hôtel, salle, dîner : un minutage partagé évite de manquer le début d’un moment."],
          ["Les dîners en extérieur", "La nuit tombe vite. Quelques lampes près des tables et de la scène font une vraie différence."],
          ["La photo de groupe", "Prévoyez-la à la première pause, en extérieur et à l’ombre, tant que tout le monde est là."],
        ],
      },
      "photographe-evenement-rabat": {
        city: "Rabat",
        intro: "Conférences, cérémonies et rencontres institutionnelles dans la capitale, à une heure de route environ de notre studio.",
        tips: [
          ["Le déroulé et le protocole", "Donnez-nous l’ordre des arrivées et la liste des personnes à photographier. Rien ne dépend alors du hasard."],
          ["Les accès", "Certains sites demandent une accréditation. Envoyez-nous les formulaires quelques jours avant."],
          ["Des photos le jour même", "Si votre communication en a besoin tout de suite, dites-le au moment du devis."],
        ],
      },
    },
  },
};

export type Dict = typeof fr;
