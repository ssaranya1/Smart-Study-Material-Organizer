import { sampleMaterials } from "../data/sampleData.js";
import { readStorage, storageKeys } from "./storage.js";

export function getMyMaterials() {
  return readStorage(storageKeys.materials, []);
}

export function getSharedMaterials() {
  const uploaded = getMyMaterials().filter((material) => material.shared);
  return [...uploaded, ...sampleMaterials];
}

export function downloadMaterial(material) {
  if (!material.dataUrl) {
    window.alert("This sample entry has no PDF file attached. Upload or share a PDF to download it.");
    return;
  }
  const link = document.createElement("a");
  link.href = material.dataUrl;
  link.download = material.fileName || `${material.title}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function recordViewed(material) {
  const recent = readStorage(storageKeys.recent, []);
  const next = [{ id: material.id, title: material.title, subject: material.subject, viewedAt: new Date().toISOString() }, ...recent.filter((item) => item.id !== material.id)].slice(0, 5);
  window.localStorage.setItem(storageKeys.recent, JSON.stringify(next));
}
