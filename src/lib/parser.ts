import type { PartialParse, PaymentType } from './types';

const COURIERS: Record<string, string> = {
  amazon: 'Amazon',
  flipkart: 'Flipkart',
  swiggy: 'Swiggy',
  zomato: 'Zomato',
  bluedart: 'Bluedart',
  dtdc: 'DTDC',
  ekart: 'Ekart',
  delhivery: 'Delhivery',
  meesho: 'Meesho',
  ajio: 'Ajio',
  myntra: 'Myntra',
  'india post': 'India Post',
  fedex: 'FedEx',
  ups: 'UPS',
};

const isYes = (s: string) =>
  /\b(yes|yeah|yep|correct|right|confirm|haan|ha|हाँ|हां|सही|అవును|సరే)\b/.test(s);

export { isYes };

export function isNo(s: string) {
  return /\b(no|nope|wrong|incorrect|nahi|नहीं|गलत|కాదు|తప్పు)\b/.test(s);
}

export function isApprove(s: string) {
  return /\b(approve|approved|accept|accepted|ok|okay|keep it|keep|allow|मंज़ूर|मंजूर|स्वीकार|ठीक|ఆమోద|అంగీకరించు|సరే)\b/.test(s);
}

export function isReject(s: string) {
  return /\b(reject|rejected|deny|denied|decline|return it|return|send it back|अस्वीकार|मना|टाइप|वापस|తిరస్కరించు|వెనక్కి)\b/.test(s);
}

export function isStatusQuery(s: string) {
  return (
    /\b(parcel|package|delivery|courier|पार्सल|डिलीवरी|कूरियर|పార్సిల్|డెలివరీ|కొరియర్)\b/.test(s) &&
    /\b(arrived|came|received|status|reached|आया|पहुँचा|स्थिति|వచ్చిందా|వచ్చింది|స్టేటస్)\b/.test(s)
  );
}

export function extractFlat(s: string): string | null {
  // "B-1204", "B 1204", "b1204"
  const letterDash = s.match(/\b([A-Za-z])\s*[-–]?\s*(\d{3,4})\b/);
  if (letterDash) {
    return `${letterDash[1].toUpperCase()}-${letterDash[2]}`;
  }
  // "flat 1204", "flat no 1204", "door 903"
  const plain = s.match(/\b(?:flat|floor|door|no\.?|number)\s*(?:no\.?\s*)?([A-Za-z]?\s*[-–]?\s*\d{3,4})\b/i);
  if (plain) {
    const raw = plain[1].replace(/\s/g, '').toUpperCase();
    return raw.includes('-') ? raw : raw.replace(/^([A-Z])/, '$1-');
  }
  // Spoken "B block 1204"
  const letterWord = s.match(/\b([A-Za-z])\s+(?:block\s+)?(\d{3,4})\b/i);
  if (letterWord) {
    return `${letterWord[1].toUpperCase()}-${letterWord[2]}`;
  }
  return null;
}

export function extractCourier(s: string): string | null {
  const lower = s.toLowerCase();
  for (const [key, name] of Object.entries(COURIERS)) {
    if (lower.includes(key)) return name;
  }
  const generic = s.match(/\b(?:courier|delivery guy|delivery boy|from)\s+([A-Za-z][A-Za-z\s]{2,20}?)(?:,|\.|$)/i);
  if (generic) {
    const cleaned = generic[1].trim();
    if (cleaned.length > 2) return cleaned;
  }
  return null;
}

// Spoken "C-O-D" is often transcribed with spaced letters ("C O D") or
// phonetically ("see oh dee"), so match those alongside the literal "cod".
const COD_RE =
  /\b(cod|cash on delivery|cash|c\.o\.d|नगद|कैश|कैश ऑन डिलीवरी|క్యాష్|నగదు)\b|చెల్లింపు డెలివరీ|कैश ऑन डिलीवरी|\bc\s*o\s*d\b|\b(?:see|cee|sea)\s+oh\s+dee\b|\bcode\b|कोड/i;
const PREPAID_RE =
  /\b(prepaid|pre-?paid|pre.?paid|pre-?pay|paid already|already paid|paid online|fully paid|प्रीपेड|पेड|ప్రీపేయిడ్)\b|\bpre\s+paid\b|\bpre\s+pay\b/i;
const AMOUNT_BEFORE_RE = /(\d{2,6})\s*(?:₹|rs\.?|rupees|rupaye|रुपये|రూపాయలు)/i;
const AMOUNT_AFTER_RE = /(?:₹|rs\.?|rupees|rupaye|रुपये|రూపాయలు)\s*(\d{2,6})/i;

export function extractAmount(s: string): number | null {
  const marked = s.match(AMOUNT_AFTER_RE) || s.match(AMOUNT_BEFORE_RE);
  if (marked) return parseInt(marked[1], 10);
  // Fall back to a lone number, but never the flat number itself.
  const flat = extractFlat(s);
  const flatDigits = flat ? flat.replace(/[^0-9]/g, '') : null;
  const candidates = [...s.matchAll(/\b(\d{2,6})\b/g)]
    .map((m) => m[1])
    .filter((n) => !flatDigits || n !== flatDigits);
  if (candidates.length === 1) return parseInt(candidates[0], 10);
  return null;
}

export function extractPaymentType(s: string): PaymentType | null {
  if (COD_RE.test(s)) return 'cod';
  if (PREPAID_RE.test(s)) return 'prepaid';
  return null;
}

/**
 * Extracts whatever parcel details are present. Courier is optional;
 * flat, payment type and (for COD) amount may be filled in later turns.
 */
export function parseParcelIntent(text: string): PartialParse {
  try {
    return {
      flat: extractFlat(text),
      courier: extractCourier(text),
      paymentType: extractPaymentType(text),
      amount: extractAmount(text),
    };
  } catch (err) {
    console.error('[DoorReady] parseParcelIntent failed:', err, text);
    return { flat: null, courier: null, paymentType: null, amount: null };
  }
}

export function mergePartial(
  base: PartialParse | null,
  next: PartialParse,
): PartialParse {
  if (!base) return next;
  return {
    flat: base.flat ?? next.flat,
    courier: base.courier ?? next.courier,
    paymentType: base.paymentType ?? next.paymentType,
    amount: base.amount ?? next.amount,
  };
}

export function missingFields(p: PartialParse): Array<'flat' | 'payment' | 'amount'> {
  const missing: Array<'flat' | 'payment' | 'amount'> = [];
  if (!p.flat) missing.push('flat');
  if (!p.paymentType) missing.push('payment');
  if (p.paymentType === 'cod' && p.amount == null) missing.push('amount');
  return missing;
}
