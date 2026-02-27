import i18n from "i18n";
import { loadAllLocales } from "./i18n.loader.js";

// Load all translations from subdirectories
const translations = loadAllLocales(["en", "gu", "hi"]);

i18n.configure({
  locales: ["en", "gu", "hi"],
  defaultLocale: "en",
  staticCatalog: translations,
  header: "accept-language",
  queryParameter: "lang",
  objectNotation: true,
  updateFiles: false,
  indent: "  ",
  api: {
    __: "t",
    __n: "tn",
  },
  register: global,
});

export default i18n;
