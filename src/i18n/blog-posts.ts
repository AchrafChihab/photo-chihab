import type { Lang } from "./lang";

export interface BlogArticleText {
  title: string;
  excerpt: string;
  readTime: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export interface BlogPostEntry {
  slug: string;
  src: string;
  w: number;
  h: number;
  photo: number;
  content: Record<Lang, BlogArticleText>;
}

export const BLOG_UI: Record<Lang, { read: string; back: string; more: string }> = {
  fr: { read: "Lire l’article", back: "Tous les conseils", more: "À lire aussi" },
  en: { read: "Read the article", back: "All articles", more: "Read next" },
  ar: { read: "اقرأ المقال", back: "كل النصائح", more: "مقالات أخرى" },
};

export const BLOG_POSTS: BlogPostEntry[] = [
  {
    slug: "choisir-photographe-mariage-maroc",
    src: "/images/portfolio/gallery-01.jpg",
    w: 800,
    h: 533,
    photo: 2,
    content: {
      fr: {
        title: "Comment choisir son photographe de mariage au Maroc\u00a0?",
        excerpt: "Les critères essentiels pour choisir le bon photographe pour votre grand jour\u00a0: style, portfolio, budget et affinité.",
        readTime: "4 min de lecture",
        sections: [
          {
            heading: "Regardez des reportages complets, pas seulement dix photos",
            paragraphs: [
              "Un mariage marocain dure souvent jusqu’à l’aube et passe d’un éclairage naturel en plein après-midi à des salles animées aux lumières changeantes. Avant de réserver, demandez à voir un reportage entier : les préparatifs, le henné, l’entrée en amariya, le dîner et la fête.",
              "Vous verrez vite si le photographe reste régulier quand la lumière devient difficile et s’il sait capturer autant les grands moments que les regards discrets des parents et des amis.",
            ],
          },
          {
            heading: "Choisissez un rythme et une présence qui vous ressemblent",
            paragraphs: [
              "Le photographe passe toute la journée à vos côtés. Une présence calme, capable de rassurer sans interrompre chaque moment, fait une énorme différence sur les expressions des mariés et des invités.",
              "Profitez d’une première rencontre ou d’un appel pour vérifier comment il travaille : combien d’assistants l’accompagnent, comment il gère le timing avec le traiteur et l’orchestre, et s’il connaît déjà votre lieu de réception.",
            ],
          },
          {
            heading: "Vérifiez les livrables et les délais avant de signer",
            paragraphs: [
              "Un contrat clair précise la durée de présence, le nombre minimum de photos retouchées, la livraison via galerie privée en ligne et les délais réels. Prévoyez aussi si vous souhaitez une séance engagement, la vidéo ou un album imprimé.",
              "À Casablanca comme partout au Maroc, réserver 6 à 12 mois à l’avance vous laisse le meilleur choix sur les dates les plus demandées, notamment entre mai et octobre.",
            ],
          },
        ],
      },
      en: {
        title: "How to choose your wedding photographer in Morocco",
        excerpt: "The essential criteria for choosing the right photographer for your big day: style, portfolio, budget and rapport.",
        readTime: "4 min read",
        sections: [
          {
            heading: "Review full weddings, not just ten highlights",
            paragraphs: [
              "A Moroccan wedding often runs until dawn, moving from bright afternoon light into dimly lit reception halls with shifting stage colors. Before booking, ask to see a full gallery from start to finish: preparations, henna, the amariya entrance, dinner, and dancing.",
              "That quickly shows whether the photographer stays consistent when light gets challenging and captures both the big moments and the quiet glances of family and close friends.",
            ],
          },
          {
            heading: "Look for a calm presence that fits your day",
            paragraphs: [
              "Your photographer is beside you for ten hours or more. Someone who guides gently without stopping every spontaneous moment makes a visible difference in how relaxed you and your guests look.",
              "Use an initial call to check practical details: how large the team is, how they coordinate timings with the caterer and band, and whether they have worked at your venue or city before.",
            ],
          },
          {
            heading: "Confirm deliverables and timelines in writing",
            paragraphs: [
              "A clear agreement should state the hours of coverage, minimum number of retouched photos, private online gallery access, and delivery timeline. Also clarify options like an engagement shoot, video coverage, or a fine-art album.",
              "In Casablanca and across Morocco, booking 6 to 12 months ahead gives you the best availability for popular dates, especially between May and October.",
            ],
          },
        ],
      },
      ar: {
        title: "كيف تختار مصور عرسك في المغرب؟",
        excerpt: "المعايير الأساسية لاختيار المصور المناسب ليومك الكبير: الأسلوب، الأعمال السابقة، الميزانية والانسجام.",
        readTime: "4 دقائق قراءة",
        sections: [
          {
            heading: "شاهد تغطية كاملة لا عشر صور مختارة فقط",
            paragraphs: [
              "يمتد العرس المغربي غالبا إلى ساعات الفجر وينتقل بين ضوء النهار القوي وقاعات الحفلات ذات الإضاءة المتغيرة. قبل الحجز، اطلب مشاهدة معرض كامل لعرس واحد: التحضيرات، الحناء، لحظة العمارية، العشاء والسهرات.",
              "هكذا تتأكد من ثبات جودة المصور في الإضاءة الصعبة وقدرته على التقاط اللحظات الكبرى والنظرات العفوية للأهل والأصدقاء.",
            ],
          },
          {
            heading: "اختر حضورا هادئا يريحكم طوال اليوم",
            paragraphs: [
              "يرافقكم المصور أكثر من عشر ساعات، لذلك فإن هدوءه وقدرته على التوجيه اللطيف دون إرباك الأجواء يظهران مباشرة في طبيعية الابتسامات والصور.",
              "في المكالمة الأولى، استفسر عن عدد أفراد الفريق، وكيف ينسق التوقيت مع الممون والفرقة الموسيقية، وهل سبق له التصوير في القاعة أو المدينة التي اخترتموها.",
            ],
          },
          {
            heading: "تأكد من تفاصيل التسليم والمدة قبل التوقيع",
            paragraphs: [
              "العقد الواضح يحدد مدة التغطية، والحد الأدنى للصور المعالجة، وطريقة التسليم عبر معرض خاص على الإنترنت، والمدة الفعلية للتسليم، بالإضافة إلى الخيارات مثل جلسة الخطوبة أو الفيديو أو الألبوم المطبوع.",
              "في الدار البيضاء وباقي مدن المغرب، الحجز قبل 6 إلى 12 شهرا يضمن لكم أفضل فرصة لتأمين التاريخ الذي ترغبون فيه.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "meilleurs-spots-photo-casablanca",
    src: "/images/portfolio/gallery-03.jpg",
    w: 1200,
    h: 831,
    photo: 5,
    content: {
      fr: {
        title: "Les 10 meilleurs spots photos à Casablanca",
        excerpt: "De la mosquée Hassan II à la Corniche, les lieux incontournables pour vos séances photo à Casablanca.",
        readTime: "4 min de lecture",
        sections: [
          {
            heading: "Bord de mer et grande lumière : l’Atlantique à l’heure dorée",
            paragraphs: [
              "La Corniche d’Aïn Diab, le phare d’El Hank et la promenade côtière offrent des horizons dégagés et une lumière chaude la dernière heure avant le coucher du soleil. Ce sont des décors parfaits pour les séances couple et famille.",
              "L’esplanade de la mosquée Hassan II séduit par ses lignes monumentales en marbre clair : privilégiez tôt le matin en semaine pour profiter du calme et d’ombres douces.",
            ],
          },
          {
            heading: "Architecture et charme urbain",
            paragraphs: [
              "Le quartier des Habous (nouvelle médina), la place Mohammed V et les façades Art déco du boulevard Mohammed V permettent des portraits éditoriaux intemporels, avec de beaux jeux d’arches, de pierre claire et de perspectives.",
              "Pour une touche plus végétale, le parc de la Ligue arabe et les jardins du parc Murdoch apportent de l’ombre naturelle même en été, très appréciable avec des enfants ou en robe de mariée.",
            ],
          },
          {
            heading: "Conseils pratiques pour une séance réussie à Casablanca",
            paragraphs: [
              "Gardez toujours 15 minutes de marge pour la circulation entre deux lieux. Sur la côte, le vent peut se lever en fin d’après-midi : prévoyez des coiffures souples ou une étole légère.",
              "Pour les séances dans des lieux historiques ou avec du matériel encombrant, dites-le-nous à la réservation afin d’anticiper les accès et le meilleur horaire.",
            ],
          },
        ],
      },
      en: {
        title: "The 10 best photo spots in Casablanca",
        excerpt: "From the Hassan II Mosque to the Corniche, the must-see places for your photo sessions in Casablanca.",
        readTime: "4 min read",
        sections: [
          {
            heading: "Seafront and golden light along the Atlantic",
            paragraphs: [
              "The Aïn Diab Corniche, El Hank lighthouse, and coastal promenade offer wide horizons and soft warm light during the final hour before sunset — ideal for couples and relaxed family walks.",
              "The esplanade of the Hassan II Mosque stands out for its pale marble geometry: arrive early on a weekday morning for quiet framing and softer shadows.",
            ],
          },
          {
            heading: "Historic architecture and green escapes",
            paragraphs: [
              "The Habous quarter, Place Mohammed V, and the Art Deco façades of downtown Casablanca deliver timeless editorial portraits framed by arches, stone textures, and clean lines.",
              "For shade and greenery, the Arab League Park and Murdoch Park keep the light flattering even in peak summer — especially helpful for children or bridal attire.",
            ],
          },
          {
            heading: "Simple tips before your shoot",
            paragraphs: [
              "Allow an extra 15 minutes between stops for Casablanca traffic, and plan for a light sea breeze near the ocean in late afternoon.",
              "Let us know during booking if you want to shoot inside heritage sites or with lighting stands so we can plan permissions and the quietest time window.",
            ],
          },
        ],
      },
      ar: {
        title: "أفضل 10 أماكن للتصوير في الدار البيضاء",
        excerpt: "من مسجد الحسن الثاني إلى الكورنيش، أماكن لا بد منها لجلسات التصوير في الدار البيضاء.",
        readTime: "4 دقائق قراءة",
        sections: [
          {
            heading: "الساحل وضوء الغروب فوق المحيط الأطلسي",
            paragraphs: [
              "كورنيش عين الدياب ومنارة العنق والممشى الساحلي تمنح آفاقا مفتوحة وضوءا ذهبيا دافئا في الساعة الأخيرة قبل الغروب، وهي مثالية لجلسات العرسان والعائلة.",
              "ساحة مسجد الحسن الثاني تتميز بخطوطها الرخامية الواسعة؛ يفضل زيارتها في الصباح الباكر خلال أيام الأسبوع للحصول على هدوء وإضاءة ناعمة.",
            ],
          },
          {
            heading: "العمارة الأصيلة والحدائق الظليلة",
            paragraphs: [
              "حي الأحباس وساحة محمد الخامس وواجهات الآرت ديكو في وسط المدينة توفر خلفيات أنيقة وأقواسا متناسقة تناسب البورتريه الكلاسيكي.",
              "أما حديقة الجامعة العربية وحديقة مردوخ فتوفران ظلا طبيعيا مريحا حتى في فصل الصيف، خاصة عند التصوير مع الأطفال أو بلباس الزفاف.",
            ],
          },
          {
            heading: "نصائح عملية ليوم التصوير",
            paragraphs: [
              "احتفظوا دائما بـ 15 دقيقة إضافية للتنقل بين المواقع بسبب حركة السير، وتوقعوا نسيم البحر الخفيف قرب الساحل في المساء.",
              "إذا رغبتم في التصوير داخل معالم تاريخية أو باستخدام معدات إضاءة إضافية، أخبرونا عند الحجز لنرتب التوقيت والترتيبات المناسبة.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "preparer-seance-portrait-famille",
    src: "/images/services/service-portrait.jpg",
    w: 800,
    h: 1000,
    photo: 6,
    content: {
      fr: {
        title: "Comment préparer votre séance portrait en famille\u00a0?",
        excerpt: "Tenues, lieu, heure idéale\u00a0: tout ce qu’il faut savoir pour réussir votre séance photo en famille.",
        readTime: "3 min de lecture",
        sections: [
          {
            heading: "Harmonisez les couleurs sans vous habiller à l’identique",
            paragraphs: [
              "Privilégiez deux ou trois teintes douces qui se répondent — ivoire, lin, beige, bleu marine ou vert olive — et évitez les gros logos ou les imprimés trop chargés qui attirent l’œil loin des visages.",
              "Pensez au confort avant tout, surtout pour les enfants : des tissus souples et des chaussures adaptées à la marche donnent tout de suite une allure plus naturelle.",
            ],
          },
          {
            heading: "Respectez le rythme des plus petits",
            paragraphs: [
              "En extérieur, l’heure dorée juste avant le coucher du soleil ou le début de matinée évite la fatigue et les yeux plissés. En studio, nous prenons le temps de laisser les enfants s’approprier l’espace avant les premiers déclenchements.",
              "Apportez de l’eau, un petit encas et un objet familier si vous venez avec un bébé : ce sont souvent les moments de pause qui donnent les plus beaux sourires.",
            ],
          },
          {
            heading: "Privilégiez le mouvement aux poses figées",
            paragraphs: [
              "Marcher main dans la main, rire ensemble ou jouer avec un ballon crée des images vivantes qui vieillissent beaucoup mieux qu’un simple regard forcé vers l’objectif.",
              "Nous alternons toujours quelques portraits classiques bien cadrés et des instants spontanés pour que votre galerie réunisse le meilleur des deux mondes.",
            ],
          },
        ],
      },
      en: {
        title: "How to prepare for a family portrait session",
        excerpt: "Outfits, place, best time of day: everything you need to know for a successful family photo session.",
        readTime: "3 min read",
        sections: [
          {
            heading: "Coordinate colors without matching identically",
            paragraphs: [
              "Stick to two or three calm tones that work together — ivory, linen, sand, navy, or soft olive — and avoid bold logos or busy patterns that pull attention away from faces.",
              "Comfort matters most, especially for young children: natural fabrics and easy shoes make movement look effortless.",
            ],
          },
          {
            heading: "Work around your children’s energy",
            paragraphs: [
              "Outdoors, early morning or the final hour before sunset gives soft light without harsh squinting. In the studio, we give little ones a few minutes to feel at home before shooting.",
              "Bring water, a small snack, and a favorite toy if you have a baby — the unscripted moments between shots are often the favorites.",
            ],
          },
          {
            heading: "Choose movement over stiff poses",
            paragraphs: [
              "Walking together, laughing, or letting kids chase a ball produces timeless images that feel true to your family rather than staged.",
              "We always balance a handful of classic posed portraits with genuine candid frames so you get both.",
            ],
          },
        ],
      },
      ar: {
        title: "كيف تحضر لجلسة صور عائلية؟",
        excerpt: "الملابس، المكان، أفضل وقت: كل ما يجب معرفته لإنجاح جلسة التصوير العائلية.",
        readTime: "3 دقائق قراءة",
        sections: [
          {
            heading: "نسّقوا الألوان دون تطابق حرفي في الملابس",
            paragraphs: [
              "اختاروا لونين أو ثلاثة ألوان هادئة متناغمة مثل العاجي والبيج والكحلي أو الزيتوني، وتجنبوا الشعارات الكبيرة والنقوش المزدحمة حتى تبقى الوجوه هي محور الصورة.",
              "الراحة مهمة جدا وخصوصا للأطفال؛ الأقمشة الخفيفة والأحذية المناسبة للمشي تمنح الصور مظهرا أكثر عفوية.",
            ],
          },
          {
            heading: "اختاروا الوقت المناسب لإيقاع الأطفال",
            paragraphs: [
              "في الخارج، الصباح الباكر أو الساعة الأخيرة قبل الغروب تمنح إضاءة مريحة للعين. وفي الاستوديو، نترك للأطفال وقتا للتعود على المكان قبل بدء التصوير.",
              "أحضروا معكم ماء ووجبة خفيفة ولعبة مألوفة للرضع، فغالبا ما تظهر أجمل الابتسامات في اللحظات البسيطة.",
            ],
          },
          {
            heading: "اتركوا مساحة للحركة والعفوية",
            paragraphs: [
              "المشي يدا بيد والضحك معا أو اللعب يخلق صورا حية وصادقة تدوم قيمتها أطول بكثير من الوقفات الجامدة.",
              "نجمع دائما بين بورتريهات كلاسيكية مرتبة ولقطات عفوية صادقة لتحصلوا على ألبوم متوازن.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "photographie-commerciale-entreprise",
    src: "/images/portfolio/gallery-05.jpg",
    w: 800,
    h: 1198,
    photo: 10,
    content: {
      fr: {
        title: "Pourquoi la photographie commerciale compte pour votre entreprise",
        excerpt: "Des visuels professionnels renforcent la crédibilité et les ventes. Voici pourquoi investir dans la photo d’entreprise.",
        readTime: "3 min de lecture",
        sections: [
          {
            heading: "Vos images parlent avant votre texte",
            paragraphs: [
              "Sur un site web, une fiche produit ou un profil LinkedIn, le visiteur se fait une idée de votre sérieux en quelques secondes. Des visuels cohérents, bien éclairés et fidèles à votre marque inspirent immédiatement confiance.",
              "À l’inverse, des photos génériques de banques d’images ou prises au téléphone peuvent affaiblir un produit pourtant irréprochable.",
            ],
          },
          {
            heading: "Préparez une banque d’images réutilisable toute l’année",
            paragraphs: [
              "Lors d’un shooting corporate ou produit, nous construisons une liste de plans pensée pour tous vos supports : bannières horizontales pour le site, formats verticaux pour les réseaux sociaux, détails produits et portraits d’équipe homogènes.",
              "Pour les séminaires et conférences, la livraison express sous 48 heures permet à votre équipe communication de publier pendant que l’événement est encore dans l’actualité.",
            ],
          },
          {
            heading: "Une direction artistique simple et fidèle à votre secteur",
            paragraphs: [
              "Qu’il s’agisse de cosmétiques, d’hôtellerie, d’immobilier ou d’industrie à Casablanca, nous adaptons la lumière et les cadrages à votre clientèle plutôt que d’appliquer un style figé.",
              "Un court échange préparatoire suffit pour définir vos besoins, le lieu idéal et un planning fluide qui ne bloque pas vos équipes.",
            ],
          },
        ],
      },
      en: {
        title: "Why commercial photography matters for your business",
        excerpt: "Professional pictures strengthen credibility and sales. Here is why business photography is worth the investment.",
        readTime: "3 min read",
        sections: [
          {
            heading: "Your visuals speak before your copy does",
            paragraphs: [
              "On a website, product page, or LinkedIn profile, visitors judge your credibility within seconds. Cohesive, well-lit photography built around your brand earns immediate trust.",
              "Generic stock images or uneven phone snapshots can undersell an otherwise excellent product or service.",
            ],
          },
          {
            heading: "Build a versatile image library in one shoot",
            paragraphs: [
              "During a corporate or product session, we plan a shot list covering every channel: wide banners for your website, vertical frames for social media, crisp product details, and consistent team headshots.",
              "For seminars and conferences, express 48-hour delivery lets your marketing team publish while the conversation is still fresh.",
            ],
          },
          {
            heading: "Art direction matched to your industry",
            paragraphs: [
              "Whether you work in cosmetics, hospitality, real estate, or industry in Casablanca, lighting and framing are tailored to your audience instead of a one-size-fits-all template.",
              "A short prep call is enough to map your priorities, venue, and a tight schedule that respects your team’s day.",
            ],
          },
        ],
      },
      ar: {
        title: "لماذا يهم التصوير التجاري شركتك",
        excerpt: "الصور الاحترافية تعزز المصداقية والمبيعات. إليك لماذا يستحق تصوير الشركات الاستثمار فيه.",
        readTime: "3 دقائق قراءة",
        sections: [
          {
            heading: "صورك تتحدث قبل أن يقرأ العميل النص",
            paragraphs: [
              "على موقعك الإلكتروني أو متجرك أو صفحتك على لينكدإن، يكوّن الزائر انطباعه خلال ثوانٍ قليلة. الصور المتناسقة ذات الإضاءة المتقنة تمنح علامتك التجارية مصداقية فورية.",
              "في المقابل، الصور الجاهزة المتكررة أو اللقطات العشوائية قد تضعف من قيمة منتج ممتاز.",
            ],
          },
          {
            heading: "اصنع مكتبة صور متكاملة من جلسة واحدة",
            paragraphs: [
              "خلال جلسات تصوير المنتجات أو الشركات، نجهز قائمة لقطات تخدم جميع قنواتكم: صور أفقية للموقع، وعمودية لشبكات التواصل، وتفاصيل دقيقة للمنتجات، وبورتريهات متناسقة للفريق.",
              "وفي الندوات والمؤتمرات، يتيح التسليم السريع خلال 48 ساعة لفريق التواصل نشر التغطية بينما لا يزال الحدث حاضرا.",
            ],
          },
          {
            heading: "إخراج بصري يناسب طبيعة نشاطكم",
            paragraphs: [
              "سواء كان مجالكم التجميل أو الفندقة أو العقارات أو الصناعة في الدار البيضاء، نضبط الإضاءة والتكوين بما يناسب جمهوركم لا بقالب واحد مكرر.",
              "مكالمة تحضيرية قصيرة تكفي لتحديد الأولويات والمكان وجدول زمني مرن يحترم وقت فريقكم.",
            ],
          },
        ],
      },
    },
  },
];

export const BLOG_SLUGS = BLOG_POSTS.map((p) => p.slug);
export const BLOG_PATHS = BLOG_SLUGS.map((slug) => `/blog/${slug}`);
export const findBlogPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
