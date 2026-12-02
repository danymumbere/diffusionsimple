// js/storage.js — LocalStorage manager
const STORAGE_KEY = "diffusionsimple_favoris_v1";

export function getFavoris() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erreur lecture", e);
    return [];
  }
}

export function saveFavori(item) {
  try {
    const favoris = getFavoris();
    if (!favoris.some(f => f.texte === item.texte)) {
      favoris.unshift({ ...item, id: Date.now() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoris));
      return true;
    }
    return false;
  } catch (e) {
    console.error("Erreur écriture", e);
    return false;
  }
}

export function removeFavori(id) {
  try {
    let favoris = getFavoris();
    favoris = favoris.filter(f => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoris));
    return true;
  } catch (e) {
    console.error("Erreur suppression", e);
    return false;
  }
}
