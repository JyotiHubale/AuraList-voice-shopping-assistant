/**
 * NLP Command Parser for Voice Command Shopping Assistant
 * Supports English (en), Spanish (es), French (fr), and Hindi (hi).
 */

const NUMBER_MAP = {
  // English
  'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'a': 1, 'an': 1, 'dozen': 12,
  // Spanish
  'uno': 1, 'una': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5, 'seis': 6, 'siete': 7, 'ocho': 8, 'nueve': 9, 'diez': 10,
  'un': 1, 'docena': 12,
  // French
  'un': 1, 'une': 1, 'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5, 'six': 6, 'sept': 7, 'huit': 8, 'neuf': 9, 'dix': 10,
  'douzaine': 12,
  // Hindi (Transliterated and native script)
  'ek': 1, 'do': 2, 'teen': 3, 'chaar': 4, 'paanch': 5, 'chah': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'दर्जन': 12
};

const UNITS = [
  // English
  'bottles of', 'bottle of', 'packs of', 'pack of', 'bags of', 'bag of', 'cans of', 'can of', 
  'boxes of', 'box of', 'cartons of', 'carton of', 'glasses of', 'glass of', 'pieces of', 'piece of',
  'slices of', 'slice of', 'loaves of', 'loaf of', 'jars of', 'jar of',
  'kg of', 'kgs of', 'kilogram of', 'kilograms of', 'grams of', 'gram of', 'g of', 'liters of', 'liter of', 'l of',
  // Spanish
  'botellas de', 'botella de', 'paquetes de', 'paquete de', 'bolsas de', 'bolsa de', 'latas de', 'lata de',
  'cajas de', 'caja de', 'cajas', 'piezas de', 'pieza de', 'kilos de', 'kilo de', 'kg de', 'gramos de', 'litros de', 'litro de',
  // French
  'bouteilles de', 'bouteille de', 'paquets de', 'paquet de', 'sacs de', 'sac de', 'boîtes de', 'boîte de',
  'morceaux de', 'morceau de', 'tranches de', 'tranche de', 'kilos de', 'kilo de', 'grammes de', 'litres de', 'litre de',
  // Hindi
  'बोतल', 'पैकेट', 'डब्बा', 'किलो', 'ग्राम', 'लीटर', 'kilo', 'kg', 'packet', 'bottle', 'box'
];

/**
 * Normalizes input text: lowercases, removes punctuation, handles extra spacing.
 */
function normalizeText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts quantity and unit from the beginning of the text chunk.
 * E.g., "2 bottles of milk" -> quantity = 2, unit = "bottles of", item = "milk"
 */
function parseQuantityAndUnit(text) {
  const words = text.split(' ');
  let quantity = 1;
  let unit = '';
  let itemStartIndex = 0;

  // Check if first word is a number (digit or word representation)
  if (words.length > 0) {
    const firstWord = words[0];
    const numValue = parseInt(firstWord, 10);
    
    if (!isNaN(numValue)) {
      quantity = numValue;
      itemStartIndex = 1;
    } else if (NUMBER_MAP[firstWord] !== undefined) {
      quantity = NUMBER_MAP[firstWord];
      itemStartIndex = 1;
    }
  }

  // Check if the next words match a known unit phrase
  const remainingText = words.slice(itemStartIndex).join(' ');
  let foundUnit = '';
  
  for (const u of UNITS) {
    if (remainingText.startsWith(u + ' ') || remainingText === u) {
      foundUnit = u;
      itemStartIndex += u.split(' ').length;
      break;
    }
  }

  // For Hindi, sometimes the structure is [qty] [unit] [item] (e.g. "दो किलो सेब")
  // Or it could be [item] [qty] [unit] (e.g. "सेब दो किलो") but we will focus on common structures.
  
  const item = words.slice(itemStartIndex).join(' ').trim();
  return { quantity, unit: foundUnit, item };
}

/**
 * Parses the price constraint from search phrases.
 * E.g., "under 5 dollars" -> price = 5, item text cleaned
 */
function parsePriceConstraint(text, lang) {
  let priceLimit = null;
  let cleanedText = text;

  // Regex patterns for price constraints
  // English: under/less than/below/cheaper than [symbol/currency] [number]
  // Spanish: bajo/menos de/por menos de [symbol/currency] [number]
  // French: sous/moins de/a moins de [symbol/currency] [number]
  // Hindi: [number] se kam / [number] rupee se kam / [number] se niche
  
  const priceRegexes = [
    // English/Spanish/French: "under/menos de/moins de $? [number]" or "$[number]"
    /(?:under|less than|below|cheaper than|bajo|menos de|por menos de|moins de|a moins de|sous)\s*[$€£₹]?\s*(\d+(?:\.\d+)?)/i,
    // Hindi: "(\d+) (?:rupee|रुपये|रु|rs)?\s*(?:se kam|से कम|se niche|से नीचे)/i"
    /(\d+(?:\.\d+)?)\s*(?:rupees?|रुपये|रु|rs)?\s*(?:se kam|से कम|se niche|से नीचे)/i,
    // English/generic fallback: "under [number]" or "less than [number]" at the end
    /under\s*(\d+(?:\.\d+)?)/i
  ];

  for (const regex of priceRegexes) {
    const match = cleanedText.match(regex);
    if (match) {
      priceLimit = parseFloat(match[1]);
      // Remove the matched price phrase from the item search string
      cleanedText = cleanedText.replace(match[0], '').replace(/\s+/g, ' ').trim();
      
      // Clean connecting particles that link price constraint to item (e.g. "mein", "में", "in", "for", "a")
      cleanedText = cleanedText
        .replace(/(?:^|\s)(mein|in|for|at|a|de|pour|के|से|पर|ko|को|में)(?:\s|$)/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      break;
    }
  }

  return { priceLimit, cleanedText };
}

/**
 * Main parse command function
 * @param {string} rawText The spoken phrase
 * @param {string} lang Language code ('en', 'es', 'fr', 'hi')
 */
export function parseCommand(rawText, lang = 'en') {
  const normalized = normalizeText(rawText);
  if (!normalized) {
    return { intent: 'UNKNOWN', item: '', quantity: 1, unit: '', priceLimit: null, raw: rawText };
  }

  // 1. HELP intent checks
  const helpWords = {
    en: ['help', 'instructions', 'what can i say', 'how does this work'],
    es: ['ayuda', 'instrucciones', 'que puedo decir', 'cómo funciona'],
    fr: ['aide', 'instructions', 'comment faire', 'comment ca marche'],
    hi: ['help', 'मदद', 'madad', 'सहायता', 'kaise karein']
  };
  
  const currentHelpWords = helpWords[lang] || helpWords['en'];
  if (currentHelpWords.some(word => normalized === word || normalized.startsWith(word))) {
    return { intent: 'HELP', item: '', quantity: 1, unit: '', priceLimit: null, raw: rawText };
  }

  // 2. CLEAR intent checks
  const clearWords = {
    en: ['clear list', 'clear my list', 'empty list', 'delete list', 'remove all', 'reset list'],
    es: ['limpiar lista', 'vaciar lista', 'borrar lista', 'limpiar mi lista'],
    fr: ['vider la liste', 'effacer la liste', 'nettoyer la liste', 'vider ma liste'],
    hi: ['clear list', 'सूची साफ करें', 'khali karein', 'clear karein', 'sab hatao', 'सब हटाओ']
  };

  const currentClearWords = clearWords[lang] || clearWords['en'];
  if (currentClearWords.some(word => normalized === word || normalized.startsWith(word))) {
    return { intent: 'CLEAR', item: '', quantity: 1, unit: '', priceLimit: null, raw: rawText };
  }

  // 3. REMOVE intent checks
  const removePrefixes = {
    en: ['remove', 'delete', 'take off', 'scratch off'],
    es: ['quitar', 'eliminar', 'borrar', 'saca'],
    fr: ['supprimer', 'retirer', 'enlever', 'effacer'],
    hi: ['remove', 'hatao', 'hatayein', 'hataen', 'hata'] // Hindi verbs often come at the end, will check suffixes too
  };

  // Check prefix first (English, Spanish, French, some Hindi)
  const currentRemovePrefixes = removePrefixes[lang] || removePrefixes['en'];
  for (const prefix of currentRemovePrefixes) {
    if (normalized.startsWith(prefix + ' ')) {
      let itemChunk = normalized.substring(prefix.length + 1).trim();
      // Remove language fillers like "from my list", "de mi lista", "de la liste", "se"
      itemChunk = itemChunk
        .replace(/\b(from my list|from list|off my list)\b/gi, '')
        .replace(/\b(de mi lista|de la lista)\b/gi, '')
        .replace(/\b(de ma liste|de la liste)\b/gi, '')
        .trim();
      
      const parsed = parseQuantityAndUnit(itemChunk);
      return { intent: 'REMOVE', item: parsed.item, quantity: parsed.quantity, unit: parsed.unit, priceLimit: null, raw: rawText };
    }
  }

  // Hindi suffix check: e.g. "doodh hatao" or "दूध हटाएँ" or "दूध हटाओ"
  if (lang === 'hi' || lang === 'en') { // Allow simple transliteration check in general
    const hiRemoveSuffixes = ['hatao', 'hatayein', 'hataen', 'hata', 'हटाएँ', 'हटाओ', 'निकालें', 'निकालो'];
    for (const suffix of hiRemoveSuffixes) {
      if (normalized.endsWith(' ' + suffix) || normalized === suffix) {
        let itemChunk = normalized.substring(0, normalized.length - suffix.length - 1).trim();
        itemChunk = itemChunk.replace(/\b(se|से)\b/gi, '').trim(); // Remove "se" (from)
        const parsed = parseQuantityAndUnit(itemChunk);
        return { intent: 'REMOVE', item: parsed.item, quantity: parsed.quantity, unit: parsed.unit, priceLimit: null, raw: rawText };
      }
    }
  }

  // 4. SEARCH intent checks
  const searchPrefixes = {
    en: ['find me', 'find', 'search for', 'search', 'show me', 'look for'],
    es: ['buscar', 'encontrar', 'encuentra', 'busca', 'muestrame'],
    fr: ['trouver', 'chercher', 'cherche', 'trouve', 'montre moi'],
    hi: ['find', 'search', 'dhoondo', 'khojein', 'dhoondhein', 'khojo', 'khoj']
  };

  const currentSearchPrefixes = searchPrefixes[lang] || searchPrefixes['en'];
  for (const prefix of currentSearchPrefixes) {
    if (normalized.startsWith(prefix + ' ')) {
      const searchChunk = normalized.substring(prefix.length + 1).trim();
      const { priceLimit, cleanedText } = parsePriceConstraint(searchChunk, lang);
      return { intent: 'SEARCH', item: cleanedText, quantity: 1, unit: '', priceLimit, raw: rawText };
    }
  }

  // Hindi search suffix check: e.g. "organic apple dhoondo" or "सेब ढूँढें"
  if (lang === 'hi' || lang === 'en') {
    const hiSearchSuffixes = ['dhoondo', 'khojein', 'dhoondhein', 'khojo', 'dhundho', 'ढूँढें', 'खोजें', 'ढूंढो', 'दिखाओ'];
    for (const suffix of hiSearchSuffixes) {
      if (normalized.endsWith(' ' + suffix)) {
        const searchChunk = normalized.substring(0, normalized.length - suffix.length - 1).trim();
        const { priceLimit, cleanedText } = parsePriceConstraint(searchChunk, lang);
        return { intent: 'SEARCH', item: cleanedText, quantity: 1, unit: '', priceLimit, raw: rawText };
      }
    }
  }

  // 5. ADD intent checks
  const addPrefixes = {
    en: ['add', 'buy', 'need', 'want', 'get', 'put', 'i want to buy', 'i need to add', 'i want', 'i need'],
    es: ['agregar', 'añadir', 'comprar', 'necesito', 'quiero', 'pon', 'puedes añadir'],
    fr: ['ajouter', 'acheter', 'j\'ai besoin de', 'je veux', 'mets', 'ajoute'],
    hi: ['add', 'jodein', 'jodo', 'lao', 'kharido']
  };

  const currentAddPrefixes = addPrefixes[lang] || addPrefixes['en'];
  for (const prefix of currentAddPrefixes) {
    if (normalized.startsWith(prefix + ' ')) {
      let itemChunk = normalized.substring(prefix.length + 1).trim();
      // Remove language fillers like "to my list", "on the list", "de mi lista", "a la liste"
      itemChunk = itemChunk
        .replace(/\b(to my list|to the list|on the list|on my list|in my list)\b/gi, '')
        .replace(/\b(a mi lista|en mi lista|a la lista)\b/gi, '')
        .replace(/\b(a ma liste|sur la liste|dans la liste)\b/gi, '')
        .trim();
      
      const parsed = parseQuantityAndUnit(itemChunk);
      return { intent: 'ADD', item: parsed.item, quantity: parsed.quantity, unit: parsed.unit, priceLimit: null, raw: rawText };
    }
  }

  // Hindi add suffix check: e.g. "doodh jodein" or "सेब जोड़ें" or "दूध चाहिए"
  if (lang === 'hi' || lang === 'en') {
    const hiAddSuffixes = [
      'jodein', 'jodo', 'chahiye', 'lao', 'kharido', 'add karein', 'add karo',
      'जोड़ें', 'जोड़ो', 'चाहिए', 'लाओ', 'खरीदें', 'खरीदो'
    ];
    for (const suffix of hiAddSuffixes) {
      if (normalized.endsWith(' ' + suffix)) {
        let itemChunk = normalized.substring(0, normalized.length - suffix.length - 1).trim();
        itemChunk = itemChunk
          .replace(/\b(ko|को|mein|में|pe|पे|par|पर)\b/gi, '') // Remove case markers or postpositions
          .trim();
        const parsed = parseQuantityAndUnit(itemChunk);
        return { intent: 'ADD', item: parsed.item, quantity: parsed.quantity, unit: parsed.unit, priceLimit: null, raw: rawText };
      }
    }
  }

  // 6. DEFAULT FALLBACK: If nothing matches, treat the entire string as an ADD intent.
  // This supports direct voice inputs like "milk", "two apples", "organic water".
  const parsedFallback = parseQuantityAndUnit(normalized);
  if (parsedFallback.item) {
    return {
      intent: 'ADD',
      item: parsedFallback.item,
      quantity: parsedFallback.quantity,
      unit: parsedFallback.unit,
      priceLimit: null,
      raw: rawText
    };
  }

  return { intent: 'UNKNOWN', item: '', quantity: 1, unit: '', priceLimit: null, raw: rawText };
}
