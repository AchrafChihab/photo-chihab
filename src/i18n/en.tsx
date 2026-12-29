import type { Dict } from "./fr";

export const en: Dict = {
  htmlLang: "en",
  og: "en_US",
  dir: "ltr",
  dates: "en-GB",
  siteTitle: "Photo Chihab, professional photographer in Casablanca",
  siteDescription:
    "Professional photography studio in Casablanca with more than 30 years of experience. Weddings, christenings, seminars, events, portraits and commercial photography in Morocco.",
  skip: "Skip to content",
  book: "Book a date",
  write: "Message us on WhatsApp",
  address: "Casablanca, Morocco",

  meta: {
    "/": {
      title: "Photographer in Casablanca for over 30 years, weddings and events",
      description:
        "Photography studio in Casablanca with more than 30 years of experience. Weddings, christenings, seminars, events, portraits and commercial photography across Morocco.",
    },
    "/services": {
      title: "Our services: weddings, portraits, commercial, events",
      description: "All our photography services in Casablanca: weddings, family portraits, commercial and event photography in Morocco.",
    },
    "/portfolio": {
      title: "Portfolio: weddings, portraits and events",
      description: "Wedding, portrait, product and event photos by a Casablanca studio with more than 30 years of experience.",
    },
    "/pricing": {
      title: "Wedding photography packages in Casablanca, by quote",
      description: "Our photography packages in Casablanca: weddings, portraits, commercial and events. Every project gets a free personal quote.",
    },
    "/about": {
      title: "About: professional photographer in Casablanca",
      description:
        "Meet the Photo Chihab team, photographers in Casablanca with more than 30 years of experience in weddings, christenings, seminars, events, portraits and commercial photography in Morocco.",
    },
    "/blog": {
      title: "Advice from photographers",
      description: "Weddings, family portraits, business photography: advice from a Casablanca studio. Articles coming soon.",
    },
    "/contact": {
      title: "Contact and booking",
      description: "Book your date with a photo studio in Casablanca: a form sent through WhatsApp, phone and email.",
    },
  },

  nav: {
    label: "Main navigation",
    menu: "Menu",
    languages: "Language",
    // Full label, and the short one for narrow computers.
    clients: ["Client area", "Client"],
    admin: ["Admin area", "Admin"],
    services: "Services",
    portfolio: "Portfolio",
    pricing: "Packages",
    about: "About",
    blog: "Blog",
    contact: "Contact",
  },
  footer: {
    line: <>Photographers in Casablanca<br />for more than thirty years.</>,
    credit: "Website by",
  },

  whatsapp: {
    other: "Hello, I am interested in a photo session.",
    "/": "Hello, I am looking for a photographer for a wedding or an event. Date: ",
    "/services": "Hello, I would like some information about your photography services.",
    "/portfolio": "Hello, I have seen your portfolio and would like some information.",
    "/pricing": "Hello, I would like a quote. Type of project, date and city: ",
    mariage: (city) => `Hello, I am looking for a wedding photographer in ${city}. Date: `,
    evenement: (city) => `Hello, I am looking for a photographer for an event in ${city}. Date: `,
  },

  cta: {
    title: <>Is your date <em>still free?</em></>,
    text: <>For a wedding, it is best to book 6 to 12 months ahead. Give us the date and the city, and we will reply with a quote.</>,
  },

  hero: {
    label: "Welcome",
    title: ["Your finest days,", "kept forever"],
    sub: "A photographer in Casablanca for more than thirty years, for your weddings, christenings, seminars and events.",
    portfolio: "See the portfolio",
    play: "Play the photo slideshow",
    pause: "Pause the photo slideshow",
  },

  home: {
    studioTitle: <>Thirty years of photography, <em>and still the <span className="souligne" data-r="">same emotion</span></em></>,
    studioText: "Weddings, christenings, seminars, parties: we know where to stand to miss nothing, and how to go unnoticed. You live the moment, we keep the glances and the laughter.",
    studioLink: "Get to know the studio",
    studioAlts: ["The henna-adorned hands of the newlyweds and their rings, in black and white", "Floral arch draped with a veil"],
    weddingTitle: <>The whole day, <em>without taking it from you</em></>,
    weddingText: "From the preparations to the party, our team follows your wedding. The engagement session is free, the pictures are retouched, then delivered in a private gallery.",
    weddingLink: "The wedding package",
    othersLabel: "Other services",
    others: [
      { title: "Portrait and family", text: "In the studio, outdoors or at the beach. We also advise you on what to wear.", link: "Portrait sessions" },
      { title: "Commercial and product", text: "Products, fashion, teams and real estate, for companies in Morocco.", link: "Business photography" },
      { title: "Events", text: "Seminars, conferences, christenings, birthdays and galas, with express delivery within 48 hours.", link: "Event coverage" },
    ],
    wallTitle: <>The big moments, <em>and the ones <span className="souligne" data-r="">beside them</span></em></>,
    wall: ["The balloon release, beside the pool.", "The table, the tea and the candles, before the guests.", "The bridal shoes, in front of the chapel."],
    reviewsLabel: "Client reviews",
    quote: (text) => `“${text}”`,
    reviews: [
      { name: "Fatima & Mehdi", service: "Wedding in Casablanca", text: "Photo Chihab captured every magical moment of our wedding. The photos are stunning, natural and full of emotion. We warmly recommend them!" },
      { name: "Nadia El Amrani", service: "Family portrait", text: "An absolutely perfect family session! The team was professional, patient with our children, and the results exceed all our expectations. Memories that will last." },
      { name: "Yasmine Benali", service: "Event", text: "A birthday gala covered with a master’s hand. Every moment was captured without the guests ever feeling uncomfortable. Discreet and professional work." },
      { name: "LEAR Morocco", service: "Commercial", text: "Excellent collaboration on our corporate shoot. Photos delivered on time, impeccable quality. Our marketing team is delighted with the result." },
    ],
    packagesTitle: <>Every project <em>gets its own quote</em></>,
    packagesLink: "Compare the packages in detail",
  },

  services: {
    title: ["Four specialities,", "one eye"],
    intro: "Weddings, portraits, commercial, events: more than thirty years of experience in every picture.",
    label: "The four services",
    alts: { desk: "Open-plan offices under a wooden ceiling, with people at their desks and a leather sofa" },
    list: [
      {
        slug: "mariage",
        title: "Weddings",
        description: "Your big day deserves perfect coverage. From the preparations to the party, we capture every precious moment of your wedding in Morocco.",
        features: ["Full-day coverage", "Free engagement session", "Professional retouching", "Private online gallery", "Luxury photo album available", "Dedicated photographer + assistant"],
      },
      {
        slug: "portrait-famille",
        title: "Portrait & Family",
        description: "Individual, couple or family portrait sessions, in the studio or outdoors in Casablanca. Natural, timeless photos that show who you really are.",
        features: ["Fully equipped studio", "Outdoor / beach sessions", "Advice on what to wear", "Expert skin retouching", "Printed photos available", "Family mini sessions"],
      },
      {
        slug: "commercial-produit",
        title: "Commercial & Product",
        description: "Commercial, advertising and product photography for companies in Morocco. Professional pictures that show your brand at its best and help you sell.",
        features: ["E-commerce product photos", "Advertising shoots", "Fashion photography", "Corporate / team photos", "Real estate shoots", "Detailed commercial report"],
      },
      {
        slug: "evenements",
        title: "Events",
        description: "Professional photo coverage of your seminars, conferences, galas, christenings, birthdays and concerts, in Casablanca and across Morocco.",
        features: ["Corporate events", "Conferences & seminars", "Galas & private parties", "Christenings & birthdays", "Concerts & shows", "Express delivery in 48h"],
      },
    ],
  },

  portfolio: {
    title: ["What we", "have seen"],
    intro: "Weddings, portraits, products and events, with more than thirty years of experience behind the camera.",
    ui: {
      gallery: "Gallery",
      filter: "Filter the photos",
      filters: { all: "All", wedding: "Weddings", portrait: "Portraits", commercial: "Commercial", event: "Events" },
      count: "Photos shown:",
      enlarge: "Enlarge:",
      enlarged: "Enlarged photo",
      close: "Close",
      previous: "Previous photo",
      next: "Next photo",
    },
    stories: {
      label: "Featured stories",
      title: "In sequence",
      count: "photos",
      items: [
        {
          id: "mariage-riad",
          title: "A wedding at the riad",
          subtitle: "Garden walk, henna, candlelit table and lantern courtyard.",
          photos: [1, 2, 9, 8],
        },
        {
          id: "seminaire-casa",
          title: "Seminar in Casablanca",
          subtitle: "Plenary hall, keynote stage and speakers.",
          photos: [12, 11],
        },
        {
          id: "lumiere-cote",
          title: "Light on the coast",
          subtitle: "Family by the Atlantic and studio portrait.",
          photos: [5, 6],
        },
      ],
    },
    photos: [
      ["Newlyweds seen from behind release a bunch of white balloons beside a pool, in front of their guests and red balloons", "The balloon release, beside the pool."],
      ["A Moroccan bride in an embroidered ivory caftan and her groom walk laughing through a Marrakech garden in front of a palm tree and terracotta wall", "A few steps together, under the palm tree."],
      ["The hands of a Moroccan bride and groom with traditional Fassi henna and gold wedding rings resting on a bouquet of peach roses and orange blossoms", "Henna and rings, on the bouquet."],
      ["Newlyweds kiss under a shower of petals, surrounded by family and friends", "Walking out under the petals."],
      ["Wooden arch draped with an ivory veil and decorated with roses, under a cloudy sky", "The arch, before the ceremony."],
      ["A Moroccan family walks laughing at sunset along a palm-lined promenade overlooking the Atlantic in Casablanca, children running after a ball", "The family, by the ocean."],
      ["Studio portrait of a young Moroccan woman in an ivory linen blazer against a soft blush-sand plaster background", "Studio portrait, soft light."],
      ["A pair of bridal shoes covered in rhinestones, in front of a white chapel", "The bride’s shoes."],
      ["A Moroccan bride and groom in a candlelit riad courtyard at dusk, the bride in a gold-embroidered ivory takchita holding white jasmine and roses", "In the riad courtyard, by lantern light."],
      ["Candlelit Moroccan wedding table with a silver teapot, gilded tea glasses, almond pastries, brass candlesticks and roses", "The table and tea, before the guests."],
      ["Brushes, powders and lipsticks lined up on a black background", "Make-up, laid flat."],
      ["Close-up of a microphone in front of the blurred audience of a lit room", "The microphone, before the speech."],
      ["A Moroccan keynote speaker addresses an audience of professionals at a seminar inside a wood-paneled Casablanca hall with lit mashrabiya accents", "The seminar, in Casablanca."],
    ],
  },

  pricing: {
    title: ["Every project", "gets its own quote"],
    intro: "Three packages as a starting point. The price depends on your date, the place and what you have in mind.",
    ask: "Ask for a quote",
    terms: "The date is confirmed when the contract is signed, with a 30% deposit. Travel costs may apply outside Casablanca, depending on the distance.",
    builder: {
      title: <>Build your <em>request</em></>,
      intro: "Pick your event type and options. Your message is formatted automatically for WhatsApp.",
      eventLabel: "Event type",
      events: ["Wedding", "Henna night", "Christening / Sbou'", "Seminar / Corporate", "Portrait & family", "Commercial & product"],
      optionsLabel: "Desired options",
      options: ["Photo & video", "2nd photographer", "Drone", "Luxury 30×30 album", "Engagement session", "Express 48h delivery"],
      cityLabel: "City",
      cities: ["Casablanca", "Marrakech", "Rabat", "Fez", "Tangier", "Agadir", "Essaouira", "Other city"],
      dateLabel: "Target date (optional)",
      previewLabel: "WhatsApp message preview",
      send: "Send my request on WhatsApp",
      hello: "Hello Photo Chihab, I would like a personal quote:",
      fields: { event: "Event", city: "City", date: "Date", options: "Options" },
      closing: "Could you confirm your availability?",
    },
    packages: [
      {
        id: "essentiel",
        name: "Essential",
        summary: "Portraits and small events. 4 hours, one photographer, 100 retouched photos.",
        description: "Perfect for small events and mini sessions.",
        features: ["4 hours of coverage", "1 photographer", "100 retouched photos", "Private online gallery", "Delivery within 2 weeks"],
      },
      {
        id: "mariage-premium",
        name: "Premium Wedding",
        summary: "The full day, 10 hours. Two photographers, more than 300 retouched photos and a 30 x 30 cm album.",
        description: "Our most popular package for weddings.",
        features: ["Full day (10h)", "2 photographers", "Free engagement session", "More than 300 retouched photos", "Private online gallery", "One 30x30 cm album", "Delivery within 6 weeks"],
      },
      {
        id: "sur-mesure",
        name: "Luxury and bespoke",
        summary: "A full team, photo and video, with no time limit and an album designed for you.",
        description: "For exceptional projects, without compromise.",
        features: ["No time limit", "Full team", "Pre-production included", "Photo & video", "Bespoke luxury album", "Fine art prints", "Personal support"],
      },
    ],
  },

  faq: {
    title: "Before you write to us",
    list: [
      ["How far ahead should we book?", "For weddings, we recommend booking 6 to 12 months ahead to secure your date. For portraits and events, 2 to 4 weeks are usually enough."],
      ["When do we receive the photos?", "For a wedding, the full gallery is delivered within 4 to 6 weeks. For a portrait, within 1 to 2 weeks. Corporate events get express delivery within 48 hours."],
      ["Do you work all over Morocco?", "Yes. We are based in Casablanca and cover the whole country: Marrakech, Rabat, Fez, Tangier, Agadir, Essaouira and other cities too. Travel costs may apply."],
      ["Is retouching included?", "Yes, all our photos are retouched: colours, exposure and, for portraits, skin retouching that stays natural."],
      ["How does booking work?", "You write to us through the form or on WhatsApp. We talk during a free call, then you receive a personal quote. The date is confirmed when the contract is signed, with a 30% deposit."],
      ["Do you also film?", "Yes, we offer photo and video packages for weddings and events. Write to us for a personal quote."],
    ],
  },

  about: {
    title: ["More than thirty years", "behind the camera"],
    intro: "A Casablanca studio for weddings, portraits, events and businesses.",
    statement: ["We never impose a pose. We watch, we anticipate,", "and the photos look like you."],
    gearAlt: "A Sony camera fitted with a Canon lens and two other lenses, on a dark table",
    band: "Weddings, christenings, seminars and events, all over Morocco.",
    valuesTitle: "What sets us apart",
    values: [
      ["A passion for detail", "Every frame, every light, every moment is carefully chosen to make pictures that last."],
      ["A human touch", "We put every client at ease, for genuine and natural photos that are never forced."],
      ["Technical excellence", "High-end professional equipment and technical mastery, for impeccable results."],
      ["Deep Morocco", "A thorough knowledge of Moroccan places and culture, for authentic and beautiful settings."],
    ],
    cameraAlt: "A hand raises a Canon camera to the sky, the sun breaking through under the lens",
    countryTitle: "From Tangier to Agadir, from Marrakech to Fez",
    countryText: "Based in Casablanca, we cover all of Morocco with the same care and the same passion.",
  },

  blog: {
    title: ["Advice from", "photographers"],
    intro: "Weddings, families, businesses: what is useful to know before a session.",
    soon: "Coming soon",
    posts: [
      ["How to choose your wedding photographer in Morocco", "The essential criteria for choosing the right photographer for your big day: style, portfolio, budget and rapport."],
      ["The 10 best photo spots in Casablanca", "From the Hassan II Mosque to the Corniche, the must-see places for your photo sessions in Casablanca."],
      ["How to prepare for a family portrait session", "Outfits, place, best time of day: everything you need to know for a successful family photo session."],
      ["Why commercial photography matters for your business", "Professional pictures strengthen credibility and sales. Here is why business photography is worth the investment."],
    ],
  },

  contact: {
    title: [<>Is your date</>, <>still free?</>],
    intro: "Tell us the date and the city. We will reply with a quote.",
    label: "Contact details",
    hours: "Monday to Saturday, 9 am to 7 pm.",
    nextTitle: "What happens next",
    next: ["We talk during a free call.", "You receive a personal quote.", "The date is confirmed when the contract is signed, with a 30% deposit."],
    form: {
      name: "Full name",
      email: "Email (optional)",
      phone: "Phone (optional)",
      city: "City (optional)",
      service: "Service (optional)",
      choose: "Choose a service",
      options: ["Wedding", "Christening", "Seminar", "Other event", "Portrait and family", "Commercial and product", "Other"],
      date: "Date of the event (optional)",
      message: "Message",
      send: "Send on WhatsApp",
      errors: {
        name: "Enter your name.",
        email: "Check the email address, for example name@domain.com.",
        dateIncomplete: "Complete the date, or leave the field empty.",
        datePast: "Choose a date from today onwards.",
        message: "Write your message.",
      },
      hello: "Hello Photo Chihab,",
      labels: { name: "Name", email: "Email", phone: "Phone", city: "City", service: "Service", date: "Date", message: "Message" },
      doneTitle: "Your message is ready in WhatsApp",
      doneText: "WhatsApp has opened with your request already written. It has not been sent yet: press Send in WhatsApp.",
      reopen: "Nothing opened? Open WhatsApp",
      back: "Back to the form",
    },
  },

  city: {
    mariage: { h1: "Wedding photographer", title: (city) => `Wedding photographer in ${city}, Morocco`, link: "See the wedding package" },
    evenement: { h1: "Event photographer", title: (city) => `Event and conference photographer in ${city}, Morocco`, link: "See the events service" },
    in: (city) => `in ${city}`,
    travel: "We travel from Casablanca. Any travel costs are shown in your quote.",
    othersTitle: "In other cities",
    pages: {
      "photographe-mariage-casablanca": {
        city: "Casablanca",
        intro: "Casablanca is our city. No travel costs, and ocean light a few minutes from the studio.",
        tips: [
          ["The ocean at the end of the day", "The sun sets over the Atlantic. On the Corniche, the last hour gives a golden light that is kind to faces."],
          ["The esplanade of the Hassan II Mosque", "Long pale lines and plenty of space. It is best to go early, before the visitors."],
          ["An Art Deco city centre", "The white façades suit a few portraits taken while walking, away from the expected backdrops."],
        ],
      },
      "photographe-mariage-marrakech": {
        city: "Marrakech",
        intro: "Riad, palace or desert camp in Agafay: in Marrakech every venue needs a different light, and that takes planning.",
        tips: [
          ["Avoid the midday sun", "From May to September the light is harsh and the heat is strong. Plan the couple photos early in the morning or just before sunset."],
          ["Getting ready in a riad", "Patios are narrow and the light falls from above. A room with a window or a door onto the patio makes all the difference."],
          ["Ramparts, Palmeraie or Agafay", "The ochre ramparts light up in the late afternoon. For Agafay, allow for the drive from the city in your schedule."],
        ],
      },
      "photographe-mariage-rabat": {
        city: "Rabat",
        intro: "A calm capital between the ocean and the Bouregreg river, about an hour’s drive from our studio.",
        tips: [
          ["The Kasbah of the Udayas", "White and blue walls, a garden and a view over the estuary. The lanes are narrow: come as a couple, without the whole party."],
          ["The columns of the Hassan Tower", "The esplanade gives wide perspectives. In the morning it is quieter and the light is softer."],
          ["Ask for permits early", "Some monuments require one for a session with equipment. Tell us what you have in mind when you book."],
        ],
      },
      "photographe-mariage-fes": {
        city: "Fez",
        intro: "The medina of Fez is a World Heritage site and is explored on foot. A wedding there needs a little advance planning.",
        tips: [
          ["On foot in the medina", "Cars cannot enter. Allow time between the riad and the venue, especially in ceremonial dress."],
          ["Zellige, plaster and cedar", "Interiors are ornate and often dark. Leave the lamps on: they make the mood of the photos."],
          ["The view from the Marinid Tombs", "Above the city, this is the place for sunset, with the whole medina behind you."],
        ],
      },
      "photographe-mariage-tanger": {
        city: "Tangier",
        intro: "Between the Mediterranean and the Atlantic, the light in Tangier changes fast. A sheltered plan is wise in case of wind.",
        tips: [
          ["Plan for the east wind", "It can blow hard. For the veil and the hair, choose a sheltered courtyard before going to the beach."],
          ["Cape Spartel", "West of the city, the sun goes down into the ocean. Allow half an hour by road."],
          ["The kasbah and the strait", "Pale walls, terraces and the sea below. On a clear day you can see Spain."],
        ],
      },
      "photographe-mariage-agadir": {
        city: "Agadir",
        intro: "A long bay, sunshine almost all year and plenty of space: Agadir is made for weddings facing the sea.",
        tips: [
          ["A ceremony on the beach", "Sand reflects light onto faces. In the middle of the day, a shade sail saves everyone from squinting."],
          ["Thirty minutes before dinner", "The sun sets on the ocean side. Keep half an hour for the two of you at that moment, the guests will wait."],
          ["The hill of Agadir Oufella", "From the old kasbah you can see the whole bay. It is windy up there: a shawl is useful."],
        ],
      },
      "photographe-mariage-essaouira": {
        city: "Essaouira",
        intro: "A white and blue medina, ramparts on the ocean and wind: Essaouira gives lively photos, if you plan for it.",
        tips: [
          ["Work with the wind", "It blows mostly on summer afternoons. A short or well-pinned veil holds better, and mornings are calmer."],
          ["The ramparts at sunset", "The sqala looks out over the waves. It is often busy: step aside a little to be on your own."],
          ["A short walk in the medina", "White walls, blue doors, streets without cars. Twenty minutes are enough for a series of portraits."],
        ],
      },
      "photographe-evenement-casablanca": {
        city: "Casablanca",
        intro: "Seminars, conferences, launches and company parties, by a studio based in Casablanca. Express delivery within 48 hours.",
        tips: [
          ["Send us the programme", "With the times and the names of the speakers, we know where to stand at every moment."],
          ["Think about the stage light", "A face lit from the front works better than a very bright screen behind the speaker. One test before the opening is enough."],
          ["Make the most of it for the team", "A quiet corner and a few minutes per group are all it takes to shoot team portraits the same day."],
        ],
      },
      "photographe-evenement-marrakech": {
        city: "Marrakech",
        intro: "Congresses, conventions and company trips in Marrakech, from the plenary to the dinner, with express delivery within 48 hours.",
        tips: [
          ["Several venues, one schedule", "Hotel, conference room, dinner: a shared timetable means no opening moment is missed."],
          ["Outdoor dinners", "Night falls quickly. A few lamps near the tables and the stage make a real difference."],
          ["The group photo", "Plan it for the first break, outdoors and in the shade, while everyone is still there."],
        ],
      },
      "photographe-evenement-rabat": {
        city: "Rabat",
        intro: "Conferences, ceremonies and institutional meetings in the capital, about an hour’s drive from our studio.",
        tips: [
          ["Running order and protocol", "Give us the order of arrivals and the list of people to photograph. Nothing is then left to chance."],
          ["Access", "Some sites require accreditation. Send us the forms a few days ahead."],
          ["Photos on the same day", "If your communications team needs some straight away, tell us when you ask for the quote."],
        ],
      },
    },
  },
};
