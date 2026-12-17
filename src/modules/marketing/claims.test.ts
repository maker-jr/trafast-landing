import { describe, expect, it } from "vitest";
import { en } from "./pages/landing/i18n/en";
import { pcm } from "./pages/landing/i18n/pcm";
import { ha } from "./pages/landing/i18n/ha";
import { yo } from "./pages/landing/i18n/yo";
import { ig } from "./pages/landing/i18n/ig";

/**
 * App spec section 8: claims the money rules made untrue. Each must be gone
 * from every language file, and from the pages and mock-ups that carry English
 * copy of their own.
 */
const sources = import.meta.glob(
  ["./pages/**/*.{ts,tsx}", "!./pages/**/*.test.{ts,tsx}"],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

const LANGUAGE_FILE = /\/i18n\/(en|pcm|ha|yo|ig)\.ts$/;
const languageFiles = Object.keys(sources).filter((p) => LANGUAGE_FILE.test(p));
const dicts = { en, pcm, ha, yo, ig };

/** Paths of every source still carrying one of the phrases. */
function carriers(phrases: string[], except: (path: string) => boolean = () => false) {
  return Object.entries(sources)
    .filter(([path]) => !except(path))
    .flatMap(([path, text]) =>
      phrases.filter((p) => text.includes(p)).map((p) => `${path}: “${p}”`),
    );
}

const CLAIMS: { claim: string; old: string[] }[] = [
  {
    claim: "Nothing is moved or set aside.",
    old: [
      "Nothing is moved or set aside",
      "Nothing dey moved or set aside",
      "Babu abin da ake motsa ko ajiye",
      "Kò sí ohun tí a gbé tàbí fi pamọ́",
      "Ọ dịghị ihe a na-ebugharị ma ọ bụ debe iche",
    ],
  },
  {
    claim: "Instant. Final. No take-backs.",
    old: [
      "Instant. Final.",
      "No take-back",
      "Nan take. Tabbatacce.",
      "Babu mayarwa",
      "Lẹ́sẹ̀kẹsẹ̀. Pátápátá.",
      "Kò sí ìgbàpadà",
      "Ozugbo. Kpamkpam.",
      "Enweghị nweghachi",
      "Instant · Final",
      "9:41:07 · Final",
    ],
  },
  {
    claim: "Your payment was final the moment it happened.",
    old: [
      "Your payment was final the moment it happened",
      "Your payment don final di moment e happen",
      "Biyanka ya tabbata tun lokacin da ya faru",
      "Owó rẹ ti parí ní àsìkò tí ó ṣẹlẹ̀",
      "Ụgwọ gị gwụchara ozugbo o mere",
      "They were already final",
      "record is what makes it final",
    ],
  },
  {
    claim: "we honour the offline payment",
    old: ["we honour the offline payment"],
  },
  {
    claim: "Can a payment be reversed? No.",
    old: [
      "No. The moment they accept, it’s final on both phones",
      "No. Di moment dem accept, e final for both phones",
      "A’a. Da suka karɓa, ya tabbata a wayoyin biyu",
      "Rárá. Ní àsìkò tí wọ́n bá gbà á, ó ti parí lórí fóònù méjèèjì",
      "Mba. Ozugbo ha nabatara ya, ọ gwụla n’ekwentị abụọ",
      "a completed payment cannot be reversed",
    ],
  },
  {
    claim: "Every payment is locked to your face or fingerprint",
    old: [
      "locked to your face or fingerprint",
      "needs your face or fingerprint",
      "need your face or fingerprint",
      "an kulle shi da fuskarka ko yatsanka",
      "na buƙatar fuskarka ko yatsanka",
      "ni a ti fi ojú rẹ tàbí ìka rẹ tì",
      "Gbogbo owó nílò ojú rẹ tàbí ìka rẹ",
      "A kpọchiri ụgwọ ọ bụla n’ihu gị",
      "chọrọ ihu gị ma ọ bụ mkpịsị aka gị",
      "Nobody can pay from it",
      "Nobody fit pay from am",
      "Babu wanda zai iya biya daga ita",
      "Kò sí ẹni tí ó lè sanwó láti ibẹ̀",
      "Ọ dịghị onye nwere ike ịkwụ ụgwọ site na ya",
    ],
  },
  {
    claim: "Each offline session ₦30,000, each day ₦100,000",
    old: ["₦30,000", "Tier 2 limits", 'value: "₦100,000"'],
  },
  {
    claim: "Hold to send, Hold to pay, Keep holding",
    old: [
      "Hold to send",
      "Hold to pay",
      "Keep holding",
      "Hold, don’t tap",
      "They hold, you wait",
      "Still hold am",
      "Hold am, no tap",
      "Dem hold, you wait",
      "Riƙe don turawa",
      "Ci gaba da riƙewa",
      "Riƙe, ba taɓawa ba",
      "Su riƙe, ka jira",
      "Dì mú láti fi ránṣẹ́",
      "Tẹ̀síwájú dì mú",
      "Dì mú, kò sí títẹ̀",
      "Wọ́n dì mú, o dúró",
      "Jide ka i ziga",
      "Nọgide na-ejide",
      "Jide, apịla",
      "Ha jide, ị chere",
    ],
  },
  {
    claim: "In an account in your own name… just like any other bank account",
    old: [
      "account in your own name",
      "account number in your own name",
      "any other Nigerian bank account",
      "account wey carry your own name",
      "asusu mai sunan ka",
      "kamar kowane asusun banki na Najeriya",
      "àkáǹtì tí ó ní orúkọ rẹ",
      "bí àkáǹtì báńkì Nàìjíríà mìíràn",
      "akauntụ nwere aha gị",
      "dị ka akauntụ ụlọ akụ Naịjirịa",
      "Trafast never holds your money",
      "Trafast no dey hold your money",
      "Trafast ba ya riƙe kuɗin ka",
      "Trafast kì í di owó rẹ mú",
      "Trafast anaghị ejide ego gị",
    ],
  },
  {
    claim: "Lock your account from another device",
    old: [
      "from another device",
      "daga wata na’ura",
      "láti ẹ̀rọ mìíràn",
      "site na ngwaọrụ ọzọ",
    ],
  },
  {
    claim: "Transfers follow the standard bank charge",
    old: [
      "standard bank charge",
      "standard interbank charge",
      "normal bank charge",
      "kuɗin banki na yau da kullum",
      "owó iṣẹ́ báńkì déédéé",
      "ụgwọ ụlọ akụ nkịtị",
    ],
  },
  {
    claim: "No network needed, a safe limit, and if it says paid it's paid",
    old: [
      "No network needed",
      "Babu buƙatar network",
      "Kò nílò nẹ́tíwọ́ọ̀kì",
      "Ọ chọghị netwọk",
      "safe limit",
      "iyaka mai aminci",
      "ààlà tí ó ní ààbò",
      "ókè dị mma",
      "If it says paid, it’s paid",
      "If e say paid, e don pay",
      "Idan ya ce an biya, an biya",
      "Tí ó bá sọ pé a ti sanwó, a ti sanwó",
      "Ọ bụrụ na ọ sị akwụọla, akwụọla",
      "within one to two days",
    ],
  },
  {
    claim: "Every payment (Yorùbá): owó for a payment, not ìsanwó",
    old: ["Gbogbo owó nílò", "Gbogbo owó ojúkojú"],
  },
  {
    claim: "Deposit protection: a pause promised on every shortfall, at a fixed frequency",
    old: ["Every 10 minutes", "we stop money leaving Trafast", "alerted at once"],
  },
  {
    claim: "Your phone was already cleared",
    old: [
      "Your phone was already cleared",
      "Your phone don already clear",
      "An riga an ba wayarka izini",
      "A ti fún fóònù rẹ láṣẹ tẹ́lẹ̀",
      "E nyerela ekwentị gị ikike",
    ],
  },
  {
    claim: "Settles the moment you reconnect, with no deadline",
    old: [
      "Settles when you reconnect",
      "settles to your account the moment you reconnect",
      "E settle when you connect back",
      "settle inside your account di moment you connect back",
      "Zai daidaita idan ka haɗu",
      "tana shiga asusunka da ka haɗu",
      "Yóò wọ àkáǹtì nígbà tí o bá tún so pọ̀",
      "ń wọ àkáǹtì rẹ ní àsìkò tí o bá tún so pọ̀",
      "Ọ ga-abanye mgbe ị jikọtara ọzọ",
      "na-abanye n’akaụntụ gị ozugbo ị jikọtara ọzọ",
    ],
  },
  {
    claim: "Close it in the app; keys deleted at sign-out; support deleted after two years",
    old: [
      "close it at any time in the app",
      "Device security keys are deleted",
      "Support conversations are deleted after two years",
    ],
  },
  {
    claim: "Once you approve, only the person you paid can send it back",
    old: ["only the person you paid can send it back"],
  },
  {
    claim: "Every Trafast receipt carries a check code",
    old: ["Each Trafast receipt carries a code"],
  },
  {
    claim: "The phone tells us the biometric passed",
    old: ["tells us yes or no", "Your phone tells us you passed"],
  },
  {
    claim: "Transfers to other banks always carry a fee",
    old: [
      "Transfers to other banks carry a small",
      "Transfer to other banks get small",
      "Turawa zuwa wasu bankuna na da ƙaramin",
      "Ìfiránṣẹ́ sí báńkì mìíràn ní owó iṣẹ́",
      "Nyefe n’ụlọ akụ ndị ọzọ nwere obere",
      "If any other payment",
    ],
  },
  {
    claim: "Some bills carry a Trafast fee",
    old: [
      "and some bills",
      "da wasu kuɗaɗe",
      "àti àwọn owó ìnáwó kan",
      "na ụfọdụ ụgwọ",
    ],
  },
  {
    claim: "The app's own lines in the mock-ups (app spec section 9)",
    old: ["No internet involved", "Cleared to pay up to", "Paid from your balance. No network needed."],
  },
];

describe("site claims say what the money rules make true", () => {
  it("reads all five language files", () => {
    expect(languageFiles).toHaveLength(5);
  });

  for (const { claim, old } of CLAIMS) {
    it(`“${claim}” is gone from every language file`, () => {
      expect(carriers(old)).toEqual([]);
    });
  }

  it("“holds and insures your balance” is gone, and only the deposit protection switch can say insured", () => {
    const insuring = Object.entries(sources)
      .filter(([path]) => !path.endsWith("/deposit-protection.page.tsx"))
      .filter(([, text]) => /insur/i.test(text))
      .map(([path]) => path);
    expect(insuring).toEqual([]);
    expect(carriers(["ji ya ma na-echebe ya"])).toEqual([]);
  });

  it("every language names stamp duty beside the transfer fee", () => {
    for (const [lang, dict] of Object.entries(dicts)) {
      const faq = dict.faq.items.map(([, a]) => a).join(" ");
      expect(faq, lang).toContain("stamp duty");
    }
  });

  it("every language says the money on the phone and swipe up to pay", () => {
    for (const [lang, dict] of Object.entries(dicts)) {
      const faq = dict.faq.items.map(([, a]) => a).join(" ");
      expect(faq, lang).toContain("₦20,000");
      expect(dict.hero.personal.labels.ready, lang).not.toMatch(/hold|riƙe|dì mú|jide/i);
    }
    expect(en.hero.personal.labels.ready).toBe("Swipe up to pay");
    expect(pcm.hero.personal.labels.ready).toBe("Swipe up to pay");
  });
});
