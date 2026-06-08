import { getLanguage } from "obsidian";

export type TranslationKey =
  | "statusLoaded"
  | "searchPlaceholder"
  | "searchAriaLabel"
  | "clearSearchAriaLabel"
  | "resultsAriaLabel"
  | "noMatches"
  | "matchCount";

type CountTemplate = {
  one: string;
  other: string;
};

type TranslationValue = string | CountTemplate;
type Translations = Record<TranslationKey, TranslationValue>;
type PartialTranslations = Partial<Translations>;

const DEFAULT_TRANSLATIONS: Translations = {
  statusLoaded: "File Tree Filter loaded",
  searchPlaceholder: "Filter...",
  searchAriaLabel: "Filter files and folders",
  clearSearchAriaLabel: "Clear search",
  resultsAriaLabel: "Filtered file tree",
  noMatches: "No matching files or folders.",
  matchCount: {
    one: "{{count}} match",
    other: "{{count}} matches"
  }
};

const OBSIDIAN_LANGUAGE_CODES = new Set([
  "en",
  "af",
  "am",
  "ar",
  "az",
  "be",
  "bg",
  "bn",
  "ca",
  "cs",
  "da",
  "de",
  "dv",
  "el",
  "en-gb",
  "eo",
  "es",
  "eu",
  "fa",
  "fi",
  "fr",
  "ga",
  "gl",
  "he",
  "hi",
  "hr",
  "hu",
  "id",
  "it",
  "ja",
  "ka",
  "kh",
  "kn",
  "ko",
  "ky",
  "la",
  "lt",
  "lv",
  "ml",
  "ms",
  "nan-tw",
  "ne",
  "nl",
  "nn",
  "no",
  "oc",
  "or",
  "pl",
  "pt",
  "pt-br",
  "ro",
  "ru",
  "sa",
  "si",
  "sk",
  "sl",
  "sq",
  "sr",
  "sv",
  "sw",
  "ta",
  "te",
  "th",
  "tl",
  "tr",
  "tt",
  "uk",
  "ur",
  "uz",
  "vi",
  "zh",
  "zh-tw"
]);

const TRANSLATIONS: Partial<Record<string, PartialTranslations>> = {
  am: {
    searchPlaceholder: "አጣራ...",
    searchAriaLabel: "አጣራ...",
    clearSearchAriaLabel: "ፍለጋን አጽዳ",
    noMatches: "ምንም ተዛማጅ አልተገኙም።",
    matchCount: { one: "{{count}} ውጤት", other: "{{count}} ውጤቶች" }
  },
  ar: {
    searchPlaceholder: "تصفية...",
    searchAriaLabel: "تصفية...",
    clearSearchAriaLabel: "مسح البحث",
    noMatches: "تعذر العثور على تطابق.",
    matchCount: { one: "{{count}} نتيجة", other: "{{count}} نتائج" }
  },
  be: {
    searchPlaceholder: "Фільтр...",
    searchAriaLabel: "Фільтр...",
    clearSearchAriaLabel: "Ачысціць пошук",
    noMatches: "Супадзенняў не знойдзена.",
    matchCount: { one: "{{count}} вынік", other: "{{count}} вынікаў" }
  },
  bg: {
    searchPlaceholder: "Филтър...",
    searchAriaLabel: "Филтър...",
    clearSearchAriaLabel: "Изчистете търсенето",
    noMatches: "Няма намерени съвпадения.",
    matchCount: { one: "{{count}} резултат", other: "{{count}} резултата" }
  },
  bn: {
    searchPlaceholder: "ফিল্টার...",
    searchAriaLabel: "ফিল্টার...",
    clearSearchAriaLabel: "অনুসন্ধান মুছুন",
    noMatches: "কোনো মিল পাওয়া যায়নি।",
    matchCount: { one: "{{count}}টা ফলাফল", other: "{{count}}টা ফলাফল" }
  },
  ca: {
    searchPlaceholder: "Filtre...",
    searchAriaLabel: "Filtre...",
    clearSearchAriaLabel: "Neteja la cerca",
    noMatches: "No s'han trobat coincidències.",
    matchCount: { one: "{{count}} resultat", other: "{{count}} resultats" }
  },
  cs: {
    searchPlaceholder: "Filtr…",
    searchAriaLabel: "Filtr…",
    clearSearchAriaLabel: "Smazat historii hledání",
    noMatches: "Nebyly nalezeny žádné shody.",
    matchCount: { one: "{{count}} výsledek", other: "{{count}} výsledky" }
  },
  da: {
    clearSearchAriaLabel: "Ryd søgning",
    noMatches: "Ingen matcher fundet.",
    matchCount: { one: "{{count}} resultat", other: "{{count}} resultater" }
  },
  de: {
    searchPlaceholder: "Filtern...",
    searchAriaLabel: "Filtern...",
    clearSearchAriaLabel: "Suche leeren",
    noMatches: "Keine Übereinstimmungen gefunden.",
    matchCount: { one: "{{count}} Ergebnis", other: "{{count}} Ergebnisse" }
  },
  el: {
    searchPlaceholder: "Φίλτρο...",
    searchAriaLabel: "Φίλτρο...",
    clearSearchAriaLabel: "Εκκαθάριση αναζήτησης",
    noMatches: "Δεν βρέθηκαν αποτελέσματα.",
    matchCount: { one: "{{count}} αποτέλεσμα", other: "{{count}} αποτελέσματα" }
  },
  es: {
    searchPlaceholder: "Filtrar...",
    searchAriaLabel: "Filtrar...",
    clearSearchAriaLabel: "Limpiar búsqueda",
    noMatches: "No hay coincidencias.",
    matchCount: { one: "{{count}} resultado", other: "{{count}} resultados" }
  },
  fi: {
    searchPlaceholder: "Suodata...",
    searchAriaLabel: "Suodata...",
    clearSearchAriaLabel: "Tyhjennä haku",
    noMatches: "Tuloksia ei löytynyt.",
    matchCount: { one: "{{count}} tulos", other: "{{count}} tulosta" }
  },
  fr: {
    searchPlaceholder: "Filtrer...",
    searchAriaLabel: "Filtrer...",
    clearSearchAriaLabel: "Effacer la recherche",
    noMatches: "Aucun résultat.",
    matchCount: { one: "{{count}} résultat", other: "{{count}} résultats" }
  },
  ga: {
    searchPlaceholder: "Scagaire...",
    searchAriaLabel: "Scagaire...",
    clearSearchAriaLabel: "Cuardach soiléir",
    noMatches: "Níor aimsíodh aon chluichí.",
    matchCount: { one: "Toradh {{count}}", other: "Torthaí {{count}}" }
  },
  he: {
    searchPlaceholder: "מסנן...",
    searchAriaLabel: "מסנן...",
    clearSearchAriaLabel: "חיפוש נקי",
    noMatches: "אין תוצאות מתאימות.",
    matchCount: { one: "{{count}} תוצאה", other: "{{count}} תוצאות" }
  },
  hr: {
    clearSearchAriaLabel: "Očisti pretragu"
  },
  hu: {
    searchPlaceholder: "Szűrő...",
    searchAriaLabel: "Szűrő...",
    clearSearchAriaLabel: "Keresés törlése",
    noMatches: "Nincs találat.",
    matchCount: { one: "{{count}} találat", other: "{{count}} találat" }
  },
  id: {
    clearSearchAriaLabel: "Hapus penelusuran",
    noMatches: "Tidak ditemukan kecocokan.",
    matchCount: { one: "{{count}} hasil", other: "{{count}} hasil" }
  },
  it: {
    searchPlaceholder: "Filtra...",
    searchAriaLabel: "Filtra...",
    clearSearchAriaLabel: "Cancella ricerca",
    noMatches: "Nessun risultato trovato.",
    matchCount: { one: "{{count}} risultato", other: "{{count}} risultati" }
  },
  ja: {
    searchPlaceholder: "フィルター…",
    searchAriaLabel: "フィルター…",
    clearSearchAriaLabel: "検索を削除",
    noMatches: "一致する箇所は見つかりませんでした。",
    matchCount: { one: "{{count}} 件の結果", other: "{{count}} 件の結果" }
  },
  ka: {
    searchPlaceholder: "ფილტრი...",
    searchAriaLabel: "ფილტრი...",
    clearSearchAriaLabel: "ძიების გასუფთავება",
    noMatches: "შედეგი ვერ მოიძებნა.",
    matchCount: { one: "{{count}} შედეგი", other: "{{count}} შედეგი" }
  },
  kh: {
    searchPlaceholder: "តម្រង...",
    searchAriaLabel: "តម្រង...",
    clearSearchAriaLabel: "ជម្រះការស្វែងរក",
    noMatches: "រកមិនឃើញការផ្គូផ្គងទេ។",
    matchCount: { one: "{{count}} លទ្ធផល", other: "{{count}} លទ្ធផល" }
  },
  ko: {
    searchPlaceholder: "필터...",
    searchAriaLabel: "필터...",
    clearSearchAriaLabel: "검색어 지우기",
    noMatches: "일치하는 결과가 없습니다.",
    matchCount: { one: "{{count}}개 결과", other: "{{count}}개 결과" }
  },
  lv: {
    searchPlaceholder: "Filtrēt...",
    searchAriaLabel: "Filtrēt...",
    clearSearchAriaLabel: "Notīrīt meklēšanu",
    noMatches: "Sakritību nav atrasts.",
    matchCount: { one: "{{count}} rezultāts", other: "{{count}} rezultāti" }
  },
  ms: {
    searchPlaceholder: "Tapis...",
    searchAriaLabel: "Tapis...",
    clearSearchAriaLabel: "Kosongkan carian",
    noMatches: "Tiada padanan dijumpai.",
    matchCount: { one: "{{count}} hasil", other: "{{count}} hasil" }
  },
  ne: {
    searchPlaceholder: "फिल्टर...",
    searchAriaLabel: "फिल्टर...",
    clearSearchAriaLabel: "खोज खाली गर्नुहोस्",
    noMatches: "कुनै पनि मेल भेटिएन।",
    matchCount: { one: "{{count}} परिणाम", other: "{{count}} परिणामहरू" }
  },
  nl: {
    clearSearchAriaLabel: "Zoekterm verwijderen",
    noMatches: "Geen match gevonden.",
    matchCount: { one: "{{count}} resultaat", other: "{{count}} resultaten" }
  },
  no: {
    clearSearchAriaLabel: "Tøm søk",
    noMatches: "Ingen søkeresultater.",
    matchCount: { one: "{{count}} resultat", other: "{{count}} resultater" }
  },
  pl: {
    searchPlaceholder: "Filtruj...",
    searchAriaLabel: "Filtruj...",
    clearSearchAriaLabel: "Wyczyść wyszukiwanie",
    noMatches: "Brak wyników.",
    matchCount: { one: "wyniki: {{count}}", other: "wyniki: {{count}}" }
  },
  pt: {
    searchPlaceholder: "Filtrar...",
    searchAriaLabel: "Filtrar...",
    clearSearchAriaLabel: "Limpar pesquisa",
    noMatches: "Nenhuma correspondência encontrada.",
    matchCount: { one: "{{count}} resultado", other: "{{count}} resultados" }
  },
  "pt-br": {
    searchPlaceholder: "Filtro...",
    searchAriaLabel: "Filtro...",
    clearSearchAriaLabel: "Limpar pesquisa",
    noMatches: "Nada foi encontrado.",
    matchCount: { one: "{{count}} resultado", other: "{{count}} resultados" }
  },
  ro: {
    searchPlaceholder: "Aplicați filtru...",
    searchAriaLabel: "Aplicați filtru...",
    clearSearchAriaLabel: "Șterge căutarea",
    noMatches: "Nu au fost găsite rezultate.",
    matchCount: { one: "{{count}} rezultat", other: "{{count}} rezultate" }
  },
  ru: {
    searchPlaceholder: "Фильтр...",
    searchAriaLabel: "Фильтр...",
    clearSearchAriaLabel: "Очистить",
    noMatches: "Совпадений не найдено.",
    matchCount: { one: "{{count}} результат", other: "{{count}} результатов" }
  },
  sa: {
    searchPlaceholder: "शोधकम्...",
    searchAriaLabel: "शोधकम्...",
    clearSearchAriaLabel: "अन्वेषणं रिक्तं कुरुत",
    noMatches: "कोऽपि मेलः न लब्धः"
  },
  si: {
    searchPlaceholder: "පෙරහන...",
    searchAriaLabel: "පෙරහන...",
    clearSearchAriaLabel: "සෙවුම හිස් කරන්න",
    noMatches: "ගැළපීම් කිසිවක් හමු නොවීය.",
    matchCount: { one: "ප්‍රතිඵල {{count}}", other: "ප්‍රතිඵල {{count}}" }
  },
  sk: {
    clearSearchAriaLabel: "Odstrániť hľadanie",
    noMatches: "Neboli nájdené žiadne zhody.",
    matchCount: {
      one: "{{count}} výsledok",
      other: "{{count}} výsledky(ov)"
    }
  },
  sl: {
    clearSearchAriaLabel: "Počisti iskanje",
    noMatches: "Ni najdenih ujemanj."
  },
  sq: {
    searchPlaceholder: "Filtër...",
    searchAriaLabel: "Filtër...",
    clearSearchAriaLabel: "Kërkim i pastër",
    noMatches: "Nuk u gjet ndonjë element.",
    matchCount: { one: "{{count}} rezultat", other: "{{count}} rezultate" }
  },
  sr: {
    searchPlaceholder: "Филтер...",
    searchAriaLabel: "Филтер...",
    clearSearchAriaLabel: "Обриши претрагу",
    noMatches: "Нема пронађених поклапања.",
    matchCount: { one: "{{count}} резултат", other: "{{count}} резултата" }
  },
  sv: {
    searchPlaceholder: "Filtrera...",
    searchAriaLabel: "Filtrera...",
    clearSearchAriaLabel: "Rensa sökning",
    noMatches: "Inga träffar hittades.",
    matchCount: { one: "{{count}} resultat", other: "{{count}} resultat" }
  },
  ta: {
    searchPlaceholder: "வடிகட்டு...",
    searchAriaLabel: "வடிகட்டு...",
    clearSearchAriaLabel: "தேடலை அழி",
    noMatches: "பொருத்தங்கள் இல்லை.",
    matchCount: { one: "{{count}} முடிவு", other: "{{count}} முடிவுகள்" }
  },
  th: {
    searchPlaceholder: "ตัวกรอง...",
    searchAriaLabel: "ตัวกรอง...",
    clearSearchAriaLabel: "ล้างผลการค้นหา",
    noMatches: "ไม่เจอคำค้นหาที่ตรงกัน",
    matchCount: { one: "{{count}} ผลลัพธ์", other: "{{count}} ผลลัพธ์" }
  },
  tr: {
    searchPlaceholder: "Filtre...",
    searchAriaLabel: "Filtre...",
    clearSearchAriaLabel: "Aramayı Temizle",
    noMatches: "Eşleşme bulunamadı",
    matchCount: { one: "{{count}} sonuç", other: "{{count}} sonuç" }
  },
  uk: {
    searchPlaceholder: "Фільтр...",
    searchAriaLabel: "Фільтр...",
    clearSearchAriaLabel: "Очистити",
    noMatches: "Збігів не знайдено.",
    matchCount: { one: "{{count}} результат", other: "{{count}} результатів" }
  },
  uz: {
    searchPlaceholder: "Filtr...",
    searchAriaLabel: "Filtr...",
    clearSearchAriaLabel: "Tozalash",
    noMatches: "Mos keladigan narsalar topilmadi.",
    matchCount: { one: "{{count}} natija", other: "{{count}} natija" }
  },
  vi: {
    searchPlaceholder: "Bộ lọc...",
    searchAriaLabel: "Bộ lọc...",
    clearSearchAriaLabel: "Xóa tìm kiếm",
    noMatches: "Không tìm thấy kết quả.",
    matchCount: { one: "{{count}} kết quả", other: "{{count}} kết quả" }
  },
  zh: {
    statusLoaded: "File Tree Filter 已加载",
    searchPlaceholder: "筛选…",
    searchAriaLabel: "筛选…",
    clearSearchAriaLabel: "清除搜索",
    resultsAriaLabel: "筛选后的文件树",
    noMatches: "未找到匹配结果。",
    matchCount: { one: "{{count}} 个结果", other: "{{count}} 个结果" }
  },
  "zh-tw": {
    statusLoaded: "File Tree Filter 已載入",
    searchPlaceholder: "過濾...",
    searchAriaLabel: "過濾...",
    clearSearchAriaLabel: "清除搜尋",
    resultsAriaLabel: "篩選後的檔案樹",
    noMatches: "未找到符合結果。",
    matchCount: { one: "{{count}} 個結果", other: "{{count}} 個結果" }
  }
};

export function t(key: TranslationKey, values: { count?: number } = {}) {
  const translation = getTranslationValue(key);

  if (typeof translation === "string") {
    return formatTemplate(translation, values);
  }

  const count = values.count ?? 0;
  return formatTemplate(count === 1 ? translation.one : translation.other, {
    count
  });
}

function getTranslationValue(key: TranslationKey): TranslationValue {
  const language = getCurrentLanguage();
  return (
    TRANSLATIONS[language]?.[key] ??
    TRANSLATIONS[getBaseLanguage(language)]?.[key] ??
    DEFAULT_TRANSLATIONS[key]
  );
}

function getCurrentLanguage() {
  const language = normalizeLanguageCode(getLanguage());
  const baseLanguage = getBaseLanguage(language);

  if (OBSIDIAN_LANGUAGE_CODES.has(language)) {
    return language;
  }

  if (OBSIDIAN_LANGUAGE_CODES.has(baseLanguage)) {
    return baseLanguage;
  }

  return "en";
}

function getBaseLanguage(language: string) {
  return language.split("-")[0];
}

function normalizeLanguageCode(language: string) {
  return String(language || "en").toLocaleLowerCase();
}

function formatTemplate(template: string, values: { count?: number }) {
  return template.replace(/\{\{count\}\}/g, String(values.count ?? 0));
}
