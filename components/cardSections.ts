// /card: the invitation for guests invited to the day before the wedding (21–22 January).
// Built from the main sections so design and shared details stay in one place.
import * as main from "./sections";
import type { Sections } from "./Invite";

type Swap = [string | RegExp, string];
const swap = (html: string, swaps: Swap[]) =>
  swaps.reduce((h, [from, to]) => {
    const next = h.replace(from, to);
    if (next === h) throw new Error(`cardSections: "${from}" not found`); // main sections changed; update this list
    return next;
  }, html);

const INVITE_GU =
  "સહર્ષ ખુશાલી સાથે જણાવવાનું કે અમારા કુળદેવી શ્રી ખોડિયાર માતાજીની અસીમ કૃપાથી પ્રતાપપરા નિવાસી અ.સૌ. મનીષાબેન તથા રાજેશભાઈ કાનજીભાઈ કાથરોટિયા";
const INVITE_EN =
  "By the grace of our kuldevi Shri Khodiyar Mataji, Smt. Manishaben &amp; Shri Rajeshbhai Kanjibhai Kathrotiya of Pratappara joyfully invite you and your family to the celebrations before the wedding of their daughter Vrutika.";

// 3rd event, Bhojan Samarambh: cloned from the Mandap Muhurat article (same venue, residence)
function bhojanArticle() {
  const mandap = main.events.match(/<article[^>]*ev-ganesh[\s\S]*?<\/article>/)?.[0];
  if (!mandap) throw new Error("cardSections: Mandap Muhurat article not found");
  return swap(mandap, [
    ['data-tint="#fbefd2"', 'data-tint="#f6eccf"'],
    [/\/media\/ev-ganesh[^")]*\.jpg/g, "/media/ev-bhojan.jpg"],
    ["aspect-ratio:1024 / 1536", "aspect-ratio:1056 / 1320"],
    ['text-[1.05em]">૨</span>', 'text-[1.05em]">૩</span>'],
    ["Mandap Muhurat</p>", "Bhojan Samarambh</p>"],
    ['alt="Mandap Muhurat"', 'alt="Bhojan Samarambh"'],
    [">મંડપ મુહૂર્ત<", ">ભોજન સમારંભ<"],
    [/The mandap is raised[^<]*/, "Join us for a delightful evening of food, fun, and festivities."],
    ["પોષ સુદ ૧૫ · શુક્રવાર, ૨૨ જાન્યુઆરી · સવારે ૮:૦૦ કલાકે", "પોષ સુદ ૧૫ · શુક્રવાર, ૨૨ જાન્યુઆરી · સાંજે ૬:૩૦ કલાકે"],
    ["Friday, 22 January · 8:00 am", "Friday, 22 January · Dinner at 6:30 in the evening"],
  ]);
}

export const cardSections: Sections = {
  ...main,
  top: swap(main.top, [
    ["શનિવાર, ૨૩ જાન્યુઆરી ૨૦૨૭", "શુક્રવાર, ૨૨ જાન્યુઆરી ૨૦૨૭"],
    ["Vrutika &amp; Meet · 23 January 2027", "Vrutika &amp; Meet · 22 January 2027"],
    [/સહર્ષ ખુશાલી[^<]*/, INVITE_GU],
    [/By the grace of our kuldevi[^<]*/, INVITE_EN],
    // bride only: drop the "&" and the groom card
    [/<p class="script -my-2[\s\S]*?Sureshbhai Bhayani<\/p><\/div>/, ""],
    ["The bride &amp; the groom", "The bride"],
    [/<span role="img" aria-label="વર કન્યા"[^>]*><\/span>/,
      '<span class="inline-block align-middle text-gold name-gu" style="font-size:min(11vw,3rem);line-height:1.35">કન્યા</span>'],
  ]),
  muhuratA: swap(main.muhuratA, [
    [/<div data-write="true"><span role="img" aria-label="શુભ મુહૂર્ત"[^>]*><\/span><\/div>/, ""],
    ['<p class="eyebrow text-ink-soft" data-reveal="true">save the date</p>', ""],
    ["mx-auto mt-10 grid", "mx-auto grid"], // headings removed, so no gap above the date
    [">શનિવાર<", ">શુક્રવાર<"],
    [">Saturday<", ">Friday<"],
    [">23<", ">22<"],
    ["પોષ વદ ૧ · સાંજે ૬:૨૦ કલાકે", "પોષ સુદ ૧૫ · ભોજન સાંજે ૬:૩૦ કલાકે"],
    ["Hast Melap at 6:20 in the evening", "Dinner at 6:30 in the evening"],
  ]),
  events: swap(main.events, [
    ["Three days of celebration", "Two days of celebration"],
    [/<article[^>]*ev-lagna[\s\S]*?<\/article>/, ""], // no Hast Melap on this card
    ['text-[1.05em]">૩</span>', 'text-[1.05em]">૪</span>'], // Raas Garba moves to 4th
    [/(<article[^>]*ev-raas)/, bhojanArticle() + "$1"], // dinner goes in 3rd, before Raas Garba
  ]),
  closing: swap(main.closing, [
    ["૨૩ જાન્યુઆરી ૨૦૨૭", "૨૨ જાન્યુઆરી ૨૦૨૭"],
    ["23 January 2027 · Amreli", "22 January 2027 · Amreli"],
  ]),
};
