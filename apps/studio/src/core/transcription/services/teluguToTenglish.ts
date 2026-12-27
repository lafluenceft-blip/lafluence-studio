/**
 * Converts Telugu Unicode script text into natural, readable Tenglish
 * (romanized Telugu in Latin characters) for short-form social captions.
 *
 * Non-Telugu characters (English words, numbers, punctuation, emojis)
 * pass through unchanged so mixed Telugu + English speech stays intact.
 */

const INDEPENDENT_VOWELS: Readonly<Record<string, string>> = {
  '\u0C05': 'a',   // అ
  '\u0C06': 'aa',  // ఆ
  '\u0C07': 'i',   // ఇ
  '\u0C08': 'ee',  // ఈ
  '\u0C09': 'u',   // ఉ
  '\u0C0A': 'oo',  // ఊ
  '\u0C0B': 'ru',  // ఋ
  '\u0C0C': 'lu',  // ఌ
  '\u0C0E': 'e',   // ఎ
  '\u0C0F': 'ee',  // ఏ
  '\u0C10': 'ai',  // ఐ
  '\u0C12': 'o',   // ఒ
  '\u0C13': 'oo',  // ఓ
  '\u0C14': 'au',  // ఔ
  '\u0C60': 'ru',  // ౠ
  '\u0C61': 'lu',  // ౡ
};

const VOWEL_SIGNS: Readonly<Record<string, string>> = {
  '\u0C3E': 'a',   // ా
  '\u0C3F': 'i',   // ి
  '\u0C40': 'ee',  // ీ
  '\u0C41': 'u',   // ు
  '\u0C42': 'oo',  // ూ
  '\u0C43': 'ru',  // ృ
  '\u0C44': 'ru',  // ౄ
  '\u0C46': 'e',   // ె
  '\u0C47': 'ee',  // ే
  '\u0C48': 'ai',  // ై
  '\u0C4A': 'o',   // ొ
  '\u0C4B': 'oo',  // ో
  '\u0C4C': 'au',  // ౌ
};

const CONSONANTS: Readonly<Record<string, string>> = {
  '\u0C15': 'k',   // క
  '\u0C16': 'kh',  // ఖ
  '\u0C17': 'g',   // గ
  '\u0C18': 'gh',  // ఘ
  '\u0C19': 'ng',  // ఙ
  '\u0C1A': 'ch',  // చ
  '\u0C1B': 'chh', // ఛ
  '\u0C1C': 'j',   // జ
  '\u0C1D': 'jh',  // ఝ
  '\u0C1E': 'ny',  // ఞ
  '\u0C1F': 't',   // ట
  '\u0C20': 'th',  // ఠ
  '\u0C21': 'd',   // డ
  '\u0C22': 'dh',  // ఢ
  '\u0C23': 'n',   // ణ
  '\u0C24': 't',   // త
  '\u0C25': 'th',  // థ
  '\u0C26': 'd',   // ద
  '\u0C27': 'dh',  // ధ
  '\u0C28': 'n',   // న
  '\u0C2A': 'p',   // ప
  '\u0C2B': 'ph',  // ఫ
  '\u0C2C': 'b',   // బ
  '\u0C2D': 'bh',  // భ
  '\u0C2E': 'm',   // మ
  '\u0C2F': 'y',   // య
  '\u0C30': 'r',   // ర
  '\u0C31': 'r',   // ఱ
  '\u0C32': 'l',   // ల
  '\u0C33': 'l',   // ళ
  '\u0C34': 'l',   // ఴ
  '\u0C35': 'v',   // వ
  '\u0C36': 'sh',  // శ
  '\u0C37': 'sh',  // ష
  '\u0C38': 's',   // స
  '\u0C39': 'h',   // హ
};

const DIGITS: Readonly<Record<string, string>> = {
  '\u0C66': '0',
  '\u0C67': '1',
  '\u0C68': '2',
  '\u0C69': '3',
  '\u0C6A': '4',
  '\u0C6B': '5',
  '\u0C6C': '6',
  '\u0C6D': '7',
  '\u0C6E': '8',
  '\u0C6F': '9',
};

const VIRAMA = '\u0C4D';      // ్
const ANUSVARA = '\u0C02';    // ం
const CANDRABINDU = '\u0C01'; // ఁ
const VISARGA = '\u0C03';     // ః
const TELUGU_SCRIPT_RE = /[\u0C00-\u0C7F]/;

/**
 * Returns `true` when the text contains at least one Telugu code point.
 */
export function containsTeluguScript(text: string): boolean {
  return TELUGU_SCRIPT_RE.test(text);
}

/**
 * Transliterates Telugu characters in `input` to Tenglish (Latin letters).
 * Leaves English, digits, punctuation, and whitespace unchanged.
 */
export function teluguToTenglish(input: string): string {
  if (!containsTeluguScript(input)) return input;

  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    const next = input[i + 1];

    const consonant = CONSONANTS[ch];
    if (consonant !== undefined) {
      out += consonant;
      if (next === VIRAMA) {
        // Virama suppresses the inherent 'a' vowel.
        i += 1;
      } else if (next !== undefined && VOWEL_SIGNS[next] !== undefined) {
        out += VOWEL_SIGNS[next];
        i += 1;
      } else {
        out += 'a';
      }
      continue;
    }

    const vowel = INDEPENDENT_VOWELS[ch];
    if (vowel !== undefined) {
      out += vowel;
      continue;
    }

    const sign = VOWEL_SIGNS[ch];
    if (sign !== undefined) {
      out += sign;
      continue;
    }

    if (ch === ANUSVARA || ch === CANDRABINDU) {
      // Natural 'm' before labial consonants (p, ph, b, bh, m) or at word end,
      // 'n' otherwise.
      const isLabial = next !== undefined && /[\u0C2A-\u0C2E]/.test(next);
      const isEnd = next === undefined || /[\s.,!?;:'"()\-]/.test(next);
      out += isLabial || isEnd ? 'm' : 'n';
      continue;
    }

    if (ch === VISARGA) {
      out += 'h';
      continue;
    }

    if (ch === VIRAMA) {
      continue;
    }

    const digit = DIGITS[ch];
    if (digit !== undefined) {
      out += digit;
      continue;
    }

    out += ch;
  }

  return out;
}
