import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load locale JSON files
export function loadLocaleMessages(locale) {
  const localePath = path.join(__dirname, "i18n", locale);
  const messages = {};

  try {
    if (!fs.existsSync(localePath)) {
      console.warn(`Locale directory not found: ${localePath}`);
      return messages;
    }

    const files = fs
      .readdirSync(localePath)
      .filter((file) => file.endsWith(".json"));

    files.forEach((file) => {
      const filename = path.basename(file, ".json");
      const filePath = path.join(localePath, file);

      try {
        const content = fs.readFileSync(filePath, "utf8");
        const translations = JSON.parse(content);
        messages[filename] = translations;
      } catch (error) {
        console.error(
          `Error loading translation file ${filePath}:`,
          error.message,
        );
      }
    });

    return messages;
  } catch (error) {
    console.error(
      `Error reading locale directory ${localePath}:`,
      error.message,
    );
    return messages;
  }
}

// Load all supported locales
export function loadAllLocales(locales = ["en", "gu", "hi"]) {
  const allTranslations = {};

  locales.forEach((locale) => {
    allTranslations[locale] = loadLocaleMessages(locale);
  });

  return allTranslations;
}
