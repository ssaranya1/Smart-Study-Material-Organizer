const KEYS = {
  user: "studyvault_user",
  session: "studyvault_session",
  materials: "studyvault_materials",
  recent: "studyvault_recent",
  savedQuestions: "studyvault_saved_questions",
  savedAnswers: "studyvault_saved_answers",
};

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from LocalStorage`, error);
    return fallback;
  }
}

export function readSessionStorage(key, fallback) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from SessionStorage`, error);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save ${key} to LocalStorage`, error);
    throw new Error("Your browser could not save this data. The file may be too large for LocalStorage.");
  }
}

export const storageKeys = KEYS;

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The selected PDF could not be read."));
    reader.readAsDataURL(file);
  });
}

export async function hashFile(file) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("File hashing is unavailable in this browser context.");
  }
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
