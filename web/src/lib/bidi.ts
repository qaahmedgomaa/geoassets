/**
 * Design-system rule 6 (Q-17): user text inside a sentence keeps its own direction. In plain-text messages this is
 * done with Unicode isolates — FSI (U+2068) … PDI (U+2069), the text equivalent of <bdi> — so an English name in an
 * Arabic sentence (or the reverse) does not move the punctuation around it (BUG-06).
 */
export const isolate = (text: string) => `\u2068${text}\u2069`;
