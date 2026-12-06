const HAS_ARABIC_RE = /[\u0600-\u06FF]/;

/**
 * Generates 10 distinct, natural alternative phrasings for a given FAQ
 * across French, English, Arabic, and Tunisian Darja so 200 answers cover
 * 2,000+ customer question variations.
 */
export function buildTenQuestionVariants(
  question: string,
  keywords: string[],
  category: string
): string[] {
  const variants: string[] = [];
  const seen = new Set<string>([question.trim().toLowerCase()]);

  const pushUnique = (text: string) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    variants.push(clean);
  };

  const kwList = keywords.map((k) => k.trim()).filter(Boolean);
  const k0 = kwList[0] || question;
  const k1 = kwList[1] || k0;
  const k2 = kwList[2] || k1;
  const k3 = kwList[3] || k2;
  const arKw = kwList.find((k) => HAS_ARABIC_RE.test(k));

  // 1-4: Natural keyword-driven phrasings
  for (const kw of kwList) {
    if (variants.length >= 4) break;
    if (HAS_ARABIC_RE.test(kw)) {
      pushUnique(`من فضلك بخصوص ${kw} ؟`);
    } else {
      pushUnique(`Bonjour, j'ai une question sur : ${kw}`);
    }
  }

  // 5-7: French natural variations
  pushUnique(`Pouvez-vous m'expliquer : ${question}`);
  pushUnique(`Je veux des informations concernant ${k0}`);
  pushUnique(`Est-ce que vous pouvez m'aider avec ${k1} ?`);

  // 8-9: English natural variations
  pushUnique(`Can you help me with ${k2} ?`);
  pushUnique(`I need details about ${k3}`);

  // 10: Arabic / Tunisian Darja variation
  if (arKw) {
    pushUnique(`عسلامة نحب نسأل على ${arKw} ؟`);
  } else {
    pushUnique(`عسلامة نحب نفهم بخصوص ${k0} ؟`);
  }

  // Guarantee exact 10 distinct variants per FAQ
  const fallbackTemplates = [
    `Infos rapides sur ${k0} (${category})`,
    `Comment fonctionne ${k1} ?`,
    `Need quick info: ${k0}`,
    `Svp détails : ${k2}`,
    `كيفاش بخصوص ${k0} ؟`,
    `نحب نعرف أكثر على ${k1}`,
    `Question client : ${k3}`,
    `Quick question about ${k1}`,
    `Aide SVP : ${k0}`,
    `Besoin d'aide sur ${category} — ${k0}`,
  ];

  for (const tpl of fallbackTemplates) {
    if (variants.length >= 10) break;
    pushUnique(tpl);
  }

  return variants.slice(0, 10);
}
