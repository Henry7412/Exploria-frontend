export type DestinationId = "puente" | "centro" | "huaca" | "larco" | "parque" | "faro";
export type DestinationCategory = "history" | "coast" | "museums";

export type DishId = "ceviche" | "lomo" | "pisco" | "chicha";
export type DishCategory = "flagship" | "drinks";

export type DestinationGuide = {
  id: DestinationId;
  slug: string;
  category: DestinationCategory;
  title: string;
  subtitle: string;
  summary: string;
  district: string;
  duration: string;
  bestTime: string;
  budget: string;
  image: string;
  prompt: string;
  highlights: string[];
  localTips: string[];
  seoKeywords: string[];
  geo: {
    latitude: number;
    longitude: number;
  };
};

export type GastronomyGuide = {
  id: DishId;
  slug: string;
  category: DishCategory;
  title: string;
  subtitle: string;
  summary: string;
  tag: string;
  priceRange: string;
  bestPairing: string;
  originNote: string;
  image: string;
  prompt: string;
  keyIngredients: string[];
  whereToTryTips: string[];
  seoKeywords: string[];
};

export const DESTINATION_GUIDES: DestinationGuide[] = [
  {
    id: "puente",
    slug: "puente-de-los-suspiros",
    category: "coast",
    title: "Puente de los Suspiros",
    subtitle: "Icono bohemio de Barranco rodeado de murales, cafés y bajada al mar.",
    summary:
      "Construido en 1876 sobre la quebrada de la Bajada de Baños, el Puente de los Suspiros es el corazón bohemio de Barranco. Conecta casonas republicanas, galerías independientes, arte urbano y el paseo peatonal que desciende hasta el océano Pacífico.",
    district: "Barranco",
    duration: "1.5 a 2 horas",
    bestTime: "Atardecer (17:00 - 19:00)",
    budget: "Acceso libre",
    image: "/assets/Destinos/puenteDeLosSuspiros.jpg",
    prompt: "Ármame una ruta a pie por el Puente de los Suspiros y Barranco con cafés y miradores",
    highlights: [
      "Cruzar el puente de madera conteniendo la respiración según la tradición limeña.",
      "Recorrer la Bajada de Baños entre murales contemporáneos y casonas históricas.",
      "Visitar la Iglesia La Ermita y el mirador hacia la Costa Verde.",
      "Cerrar con café de especialidad o pisco sour en los bares del bulevar.",
    ],
    localTips: [
      "Llega alrededor de las 17:00 para fotografiar la luz dorada antes del anochecer.",
      "Combina la visita con el Museo MATE o el MAC Barranco a menos de 10 minutos a pie.",
      "Los fines de semana suele haber músicos locales en la plazuela Chabuca Granda.",
    ],
    seoKeywords: [
      "Puente de los Suspiros",
      "Puente de los Suspiros Barranco",
      "qué hacer en Barranco Lima",
      "Bajada de Baños Barranco",
      "turismo en Barranco Perú",
      "Bridge of Sighs Lima",
    ],
    geo: { latitude: -12.1492, longitude: -77.0226 },
  },
  {
    id: "centro",
    slug: "centro-historico-de-lima",
    category: "history",
    title: "Centro Histórico de Lima",
    subtitle: "Patrimonio de la Humanidad con balcones coloniales, plazas y catacumbas.",
    summary:
      "Declarado Patrimonio Cultural de la Humanidad por la UNESCO, el Centro Histórico concentra más de cuatro siglos de arquitectura virreinal y republicana alrededor de la Plaza Mayor, la Catedral de Lima y el Convento de San Francisco.",
    district: "Cercado de Lima",
    duration: "3 a 4 horas",
    bestTime: "Mañana (09:30 - 13:00)",
    budget: "Acceso libre (museos desde S/ 20)",
    image: "/assets/Destinos/centroDelLima.jpg",
    prompt:
      "Hazme un recorrido histórico por el Centro Histórico de Lima incluyendo San Francisco y la Plaza Mayor",
    highlights: [
      "Plaza Mayor, Palacio de Gobierno (cambio de guardia al mediodía) y Catedral de Lima.",
      "Basílica y Convento de San Francisco con su biblioteca histórica y catacumbas.",
      "Jirón de la Unión y Plaza San Martín con arquitectura neoclásica.",
      "Casa de la Literatura Peruana en la antigua Estación Desamparados.",
    ],
    localTips: [
      "Llega antes de las 11:45 a la Plaza Mayor si quieres ver el cambio de guardia.",
      "Usa calzado cómodo: el núcleo histórico se disfruta mejor caminando.",
      "Evita llevar objetos de valor a la vista en avenidas muy concurridas.",
    ],
    seoKeywords: [
      "Centro Histórico de Lima",
      "qué ver en el Centro de Lima",
      "Plaza Mayor de Lima",
      "Catacumbas de San Francisco Lima",
      "recorrido histórico Lima UNESCO",
      "Historic Centre of Lima",
    ],
    geo: { latitude: -12.0464, longitude: -77.0428 },
  },
  {
    id: "huaca",
    slug: "huaca-pucllana",
    category: "history",
    title: "Huaca Pucllana",
    subtitle: "Pirámide preinca de adobe en el corazón moderno de Miraflores.",
    summary:
      "Edificada hacia el año 500 d. C. por la cultura Lima, Huaca Pucllana sorprende por su técnica antisísmica de adobitos dispuestos como libros en estante, rodeada hoy por la arquitectura contemporánea de Miraflores.",
    district: "Miraflores",
    duration: "1.5 horas",
    bestTime: "Tarde o visita nocturna iluminada",
    budget: "Entrada aprox. S/ 15 - S/ 17",
    image: "/assets/Destinos/Huaca.jpg",
    prompt:
      "Cuéntame la historia de Huaca Pucllana, horarios de visita nocturna y qué hacer cerca en Miraflores",
    highlights: [
      "Recorrido guiado obligatorio por las plataformas ceremoniales de adobe.",
      "Museo de sitio con cerámica, textiles y hallazgos de las culturas Lima y Wari.",
      "Iluminación nocturna especial disponible de miércoles a domingo.",
      "Parque de flora y fauna nativa andina al pie del complejo.",
    ],
    localTips: [
      "Verifica si prefieres el turno diurno (más detalle arquitectónico) o nocturno (ambiente único).",
      "Lleva bloqueador solar y gorra si visitas al mediodía: el recorrido es a cielo abierto.",
      "Reserva con anticipación si deseas almorzar o cenar con vista a la pirámide.",
    ],
    seoKeywords: [
      "Huaca Pucllana",
      "Huaca Pucllana Miraflores",
      "horarios y entradas Huaca Pucllana",
      "visita nocturna Huaca Pucllana",
      "pirámide preinca Lima",
      "Huaca Pucllana tour Lima",
    ],
    geo: { latitude: -12.1111, longitude: -77.0333 },
  },
  {
    id: "larco",
    slug: "museo-larco",
    category: "museums",
    title: "Museo Larco",
    subtitle: "La colección más emblemática de arte precolombino en una casona virreinal.",
    summary:
      "Ubicado en una casona del siglo XVIII construida sobre una pirámide precolombina en Pueblo Libre, el Museo Larco recorre más de 5,000 años de historia del antiguo Perú a través de oro, cerámica moche y sus célebres depósitos visitables.",
    district: "Pueblo Libre",
    duration: "2 a 2.5 horas",
    bestTime: "Mañana o tarde (10:00 - 17:00)",
    budget: "Entrada general aprox. S/ 40",
    image: "/assets/Destinos/museoLarco.jpg",
    prompt:
      "Qué salas no me puedo perder en el Museo Larco y dónde comer comida criolla cerca en Pueblo Libre",
    highlights: [
      "Salas de Oro y Plata con coronas, narigueras y pectorales ceremoniales.",
      "Depósitos visitables con más de 30,000 piezas de cerámica catalogadas.",
      "Sala de cerámica erótica precolombina, única en su enfoque cosmológico.",
      "Jardines cubiertos de buganvillas y café-restaurante en la terraza.",
    ],
    localTips: [
      "Dedica al menos 2 horas para disfrutar las salas sin prisa.",
      "Combina el paseo con una visita a la Antigua Taberna Queirolo en Pueblo Libre.",
      "El traslado desde Miraflores toma entre 20 y 30 minutos en taxi autorizado.",
    ],
    seoKeywords: [
      "Museo Larco",
      "Museo Larco Lima",
      "Museo Larco Pueblo Libre entradas",
      "arte precolombino Perú",
      "mejores museos de Lima",
      "Larco Museum Lima Peru",
    ],
    geo: { latitude: -12.0724, longitude: -77.0709 },
  },
  {
    id: "parque",
    slug: "parque-del-amor",
    category: "coast",
    title: "Parque del Amor",
    subtitle: "Mosaicos de colores, poesía peruana y vistas panorámicas al Pacífico.",
    summary:
      "Inaugurado en 1993 sobre los acantilados del Malecón Cisneros, el Parque del Amor es famoso por la escultura monumental El Beso de Víctor Delfín y su muro ondulante de mosaicos con versos de poetas peruanos frente al mar.",
    district: "Miraflores",
    duration: "45 min a 1.5 horas",
    bestTime: "Atardecer (17:15 - 18:45)",
    budget: "Acceso libre",
    image: "/assets/Destinos/parqueDelAmor.jpg",
    prompt:
      "Arma un paseo por el Malecón de Miraflores desde el Parque del Amor hasta Larcomar",
    highlights: [
      "Escultura monumental El Beso mirando al océano Pacífico.",
      "Muros de trencadís con frases románticas y poesía peruana.",
      "Vista directa a los parapentes despegando desde el Raimondi Park.",
      "Conexión directa a pie hacia el Puente Villena Rey y Larcomar.",
    ],
    localTips: [
      "Es uno de los mejores puntos de Lima para ver la puesta de sol sobre el mar.",
      "Lleva una casaca ligera: la brisa marina refresca rápido al caer la tarde.",
      "Puedes alquilar bicicleta en el malecón y recorrer todo el borde costero hasta Barranco.",
    ],
    seoKeywords: [
      "Parque del Amor",
      "Parque del Amor Miraflores",
      "Malecón de Miraflores atardecer",
      "El Beso Víctor Delfín Lima",
      "qué hacer en Miraflores Lima",
      "Parque del Amor Lima Peru",
    ],
    geo: { latitude: -12.1269, longitude: -77.0372 },
  },
  {
    id: "faro",
    slug: "faro-la-marina",
    category: "coast",
    title: "Faro La Marina",
    subtitle: "Emblemático faro azul y blanco en los acantilados del Malecón Cisneros.",
    summary:
      "Diseñado originalmente en 1900 y trasladado al Malecón Cisneros en 1973, el Faro La Marina es uno de los íconos más fotografiados de Miraflores y punto central de los parques costeros sobre la Costa Verde.",
    district: "Miraflores",
    duration: "45 min a 1 hora",
    bestTime: "Mañana clara o atardecer",
    budget: "Acceso libre",
    image: "/assets/Destinos/faro.jpg",
    prompt:
      "Qué ver cerca del Faro La Marina en Miraflores y cómo conectar con el Parque Raimondi y parapente",
    highlights: [
      "Estructura metálica de 22 metros con su clásica pintura azul y blanca.",
      "Jardines amplios ideales para picnic, correr o descansar mirando el océano.",
      "A pocos pasos del Parque Raimondi, punto de partida de vuelos en parapente.",
      "Acceso peatonal continuo hacia el Parque del Amor y el Parque Chino.",
    ],
    localTips: [
      "En verano limeño (diciembre a abril) el cielo despejado ofrece las mejores fotos del faro.",
      "Ideal para iniciar una caminata costera hacia el sur pasando por Parque del Amor y Larcomar.",
      "Hay cafés y quioscos cercanos en las calles transversales de Miraflores.",
    ],
    seoKeywords: [
      "Faro La Marina",
      "Faro La Marina Miraflores",
      "Malecón Cisneros Miraflores",
      "parapente Miraflores Lima",
      "miradores Costa Verde Lima",
      "Faro de la Marina Lima",
    ],
    geo: { latitude: -12.1235, longitude: -77.0407 },
  },
];

export const GASTRONOMY_GUIDES: GastronomyGuide[] = [
  {
    id: "ceviche",
    slug: "ceviche-limeno",
    category: "flagship",
    title: "Ceviche Limeño",
    subtitle: "Pesca fresca del día curada en limón peruano, ají limo, cebolla roja y camote.",
    summary:
      "Símbolo máximo de la cocina peruana y Patrimonio Cultural Inmaterial de la Humanidad por la UNESCO. En Lima se prepara al momento con pesca costera fresca, limón sutil recién exprimido y el equilibrio exacto entre acidez, picor y frescura.",
    tag: "Plato bandera",
    priceRange: "S/ 35 - S/ 75",
    bestPairing: "Chicha morada helada o cerveza artesanal ligera",
    originNote: "Tradición costera limeña que se disfruta principalmente al almuerzo (12:00 - 15:30).",
    image: "/assets/Gastronomia/ceviche.jpg",
    prompt:
      "Recomiéndame las mejores cevicherías tradicionales y modernas en Miraflores, Barranco y Surquillo",
    keyIngredients: [
      "Pesca blanca fresca del día (lenguado, corvina o charela).",
      "Limón sutil peruano recién exprimido.",
      "Ají limo aromático, culantro fresco y cebolla roja en pluma.",
      "Acompañado de camote glaseado, choclo desgranado y cancha serrana.",
    ],
    whereToTryTips: [
      "En Lima las cevicherías clásicas atienden sobre todo al mediodía para garantizar frescura.",
      "Pide siempre el nivel de picante a tu gusto: suave, medio o limeño clásico.",
      "Acompáñalo con una leche de tigre de entrada o un chicharrón de calamar para compartir.",
    ],
    seoKeywords: [
      "ceviche limeño",
      "dónde comer el mejor ceviche en Lima",
      "mejores cevicherías Miraflores y Barranco",
      "gastronomía peruana Lima",
      "best ceviche in Lima Peru",
    ],
  },
  {
    id: "lomo",
    slug: "lomo-saltado",
    category: "flagship",
    title: "Lomo Saltado",
    subtitle: "Fusión criollo-cantonesa al wok con lomo fino, cebolla, tomate y papas crujientes.",
    summary:
      "Nacido del encuentro entre la cocina criolla peruana y la migración cantonesa del siglo XIX, el lomo saltado combina técnica de fuego alto al wok con ingredientes peruanos como el ají amarillo y las papas fritas doradas.",
    tag: "Fusión criolla",
    priceRange: "S/ 40 - S/ 80",
    bestPairing: "Pisco sour, chicha morada o vino tinto joven",
    originNote: "Clásico de las fondas criollas limeñas y restaurantes nikkei/chifa contemporáneos.",
    image: "/assets/Gastronomia/lomoSaltado.jpg",
    prompt: "Dónde comer el mejor lomo saltado en Lima según presupuesto medio y gourmet",
    keyIngredients: [
      "Trozos de lomo fino sellados a fuego intenso para lograr sabor ahumado.",
      "Cebolla roja crujiente, tomate en gajos y tiras de ají amarillo.",
      "Salsa de soya (sillao), vinagre tinto y un toque de culantro.",
      "Servido con arroz blanco graneado y papas amarillas fritas.",
    ],
    whereToTryTips: [
      "Un gran lomo saltado se reconoce por el aroma ligeramente ahumado del wok y verduras firmes.",
      "Prueba las versiones de tabernas históricas en Pueblo Libre y Barranco.",
      "Es una excelente opción para cena cuando las cevicherías ya cerraron.",
    ],
    seoKeywords: [
      "lomo saltado",
      "dónde comer lomo saltado en Lima",
      "comida criolla Lima Perú",
      "platos típicos de Lima",
      "best lomo saltado Lima Peru",
    ],
  },
  {
    id: "pisco",
    slug: "pisco-sour",
    category: "drinks",
    title: "Pisco Sour",
    subtitle: "Cóctel emblemático del Perú con pisco quebranta, limón, jarabe y amargo de angostura.",
    summary:
      "Creado en el centro de Lima a inicios del siglo XX, el Pisco Sour es el cóctel insignia del país. Su espuma sedosa coronada con gotas de amargo de angostura equilibra potencia aromática y acidez vibrante.",
    tag: "Cóctel insignia",
    priceRange: "S/ 25 - S/ 45",
    bestPairing: "Causas limeñas, tiraditos o piqueos criollos",
    originNote: "Ligado a bares históricos del Centro de Lima y la bohemia de Barranco.",
    image: "/assets/Gastronomia/pisco.jpg",
    prompt: "Recomiéndame bares históricos y de autor en Lima para probar un auténtico Pisco Sour",
    keyIngredients: [
      "Pisco peruano puro (habitualmente uva Quebranta o Acholado).",
      "Jugo de limón sutil recién exprimido y jarabe de goma.",
      "Clara de huevo batida en coctelera con abundante hielo.",
      "Tres gotas aromáticas de amargo de angostura sobre la espuma.",
    ],
    whereToTryTips: [
      "Si prefieres un sabor más floral, pide tu Pisco Sour con pisco Italia o Torontel.",
      "También vale la pena probar un Chilcano de Pisco (más ligero y refrescante).",
      "En el Centro Histórico y Barranco hay bares centenarios dedicados al pisco.",
    ],
    seoKeywords: [
      "Pisco Sour",
      "dónde tomar pisco sour en Lima",
      "bares históricos Centro de Lima y Barranco",
      "cóctel tradicional peruano",
      "best pisco sour Lima Peru",
    ],
  },
  {
    id: "chicha",
    slug: "chicha-morada",
    category: "drinks",
    title: "Chicha Morada",
    subtitle: "Bebida refrescante de maíz morado hervido con piña, manzana, canela y clavo.",
    summary:
      "Elaborada a partir del maíz morado andino rico en antioxidantes, la chicha morada es la bebida sin alcohol favorita en las mesas limeñas. Su perfil especiado y cítrico acompaña a la perfección cualquier plato criollo o marino.",
    tag: "Bebida tradicional",
    priceRange: "S/ 10 - S/ 22",
    bestPairing: "Ceviche, anticuchos, causa limeña y lomo saltado",
    originNote: "Preparación artesanal infaltable en hogares, mercados y restaurantes de toda Lima.",
    image: "/assets/Gastronomia/chichaMorada.png",
    prompt:
      "Cuéntame sobre la chicha morada y otras bebidas tradicionales peruanas que debo probar en Lima",
    keyIngredients: [
      "Maíz morado entero con coronta hervido a fuego lento.",
      "Cáscara de piña, manzana y membrillo para aportar dulzor frutal.",
      "Ramas de canela y clavo de olor aromáticos.",
      "Toque final de limón peruano recién exprimido antes de servir fría.",
    ],
    whereToTryTips: [
      "Busca lugares donde indiquen chicha morada natural preparada en casa (no de sobre).",
      "Pídela en jarra si vas en grupo: suele rendir mucho mejor que por vaso.",
      "Si te gusta su sabor, prueba también la mazamorra morada como postre típico.",
    ],
    seoKeywords: [
      "chicha morada",
      "chicha morada peruana",
      "bebidas tradicionales de Lima",
      "maíz morado Perú gastronomía",
      "traditional Peruvian drinks Lima",
    ],
  },
];

export function getDestinationBySlug(slug: string): DestinationGuide | undefined {
  return DESTINATION_GUIDES.find((item) => item.slug === slug);
}

export function getDestinationSlugById(id: DestinationId): string {
  return DESTINATION_GUIDES.find((item) => item.id === id)?.slug ?? id;
}

export function getGastronomyBySlug(slug: string): GastronomyGuide | undefined {
  return GASTRONOMY_GUIDES.find((item) => item.slug === slug);
}

export function getGastronomySlugById(id: DishId): string {
  return GASTRONOMY_GUIDES.find((item) => item.id === id)?.slug ?? id;
}
