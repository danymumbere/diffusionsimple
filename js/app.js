// js/app.js — Point d'entrée principal de l'application
import { ANGLES, CONTENUS, CONSEILS } from "./data.js";
import { getFavoris, saveFavori, removeFavori } from "./storage.js";
import { genererMessageWhatsApp, getContenusParAngle } from "./generator.js";

document.addEventListener("DOMContentLoaded", () => {
  initialiserNavigation();
  initialiserAccueil();
  initialiserGenerateur();
  initialiserFavoris();
  initialiserConseils();
});

function initialiserNavigation() {
  const boutons = document.querySelectorAll(".app-nav button");
  boutons.forEach(btn => {
    btn.addEventListener("click", () => {
      boutons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".app-section").forEach(sec => sec.classList.remove("active"));

      if (btn.id === "nav-accueil") {
        document.getElementById("section-accueil").classList.add("active");
      } else if (btn.id === "nav-generateur") {
        document.getElementById("section-generateur").classList.add("active");
      } else if (btn.id === "nav-favoris") {
        document.getElementById("section-favoris").classList.add("active");
        afficherFavoris();
      } else if (btn.id === "nav-conseils") {
        document.getElementById("section-conseils").classList.add("active");
      }
    });
  });
}

function initialiserAccueil() {
  const grid = document.getElementById("accueil-angles-grid");
  if (!grid) return;
  grid.innerHTML = ANGLES.map(angle => `
    <div class="angle-card" data-angle="${angle.id}">
      <h3>${angle.name}</h3>
      <p>${angle.desc}</p>
    </div>
  `).join("");

  grid.querySelectorAll(".angle-card").forEach(card => {
    card.addEventListener("click", () => {
      const angleId = card.getAttribute("data-angle");
      document.getElementById("nav-generateur").click();
      const selectAngle = document.getElementById("select-angle");
      if (selectAngle) {
        selectAngle.value = angleId;
        selectAngle.dispatchEvent(new Event("change"));
      }
    });
  });
}

function initialiserGenerateur() {
  const selectAngle = document.getElementById("select-angle");
  const selectStyle = document.getElementById("select-style");
  const inputSujet = document.getElementById("input-sujet");
  const btnGenerer = document.getElementById("btn-generer");
  const previewCanvas = document.getElementById("preview-canvas");
  const previewText = previewCanvas?.querySelector(".preview-text");
  const outputMessage = document.getElementById("output-message");
  const libraryList = document.getElementById("library-suggestions");

  if (!selectAngle) return;

  selectAngle.innerHTML = ANGLES.map(a => `<option value="${a.id}">${a.name}</option>`).join("");

  function mettreAJourSuggestions() {
    const angleId = selectAngle.value;
    const items = getContenusParAngle(angleId);
    if (libraryList) {
      libraryList.innerHTML = items.map(item => `
        <div class="library-item" data-texte="${encodeURIComponent(item.texte)}">
          ${item.type === 'verset' ? '📖' : '💡'} ${item.texte}
        </div>
      `).join("");

      libraryList.querySelectorAll(".library-item").forEach(el => {
        el.addEventListener("click", () => {
          inputSujet.value = decodeURIComponent(el.getAttribute("data-texte"));
          btnGenerer.click();
        });
      });
    }
  }

  selectAngle.addEventListener("change", () => {
    mettreAJourSuggestions();
    if (inputSujet && !inputSujet.value) {
      const items = getContenusParAngle(selectAngle.value);
      if (items.length > 0) inputSujet.value = items[0].texte;
    }
    btnGenerer.click();
  });

  selectStyle.addEventListener("change", () => {
    previewCanvas.className = `preview-canvas ${selectStyle.value}`;
  });

  btnGenerer.addEventListener("click", () => {
    const texte = inputSujet.value.trim() || "Sélectionnez ou écrivez votre pensée ici...";
    if (previewText) previewText.textContent = texte;
    if (outputMessage) {
      outputMessage.value = genererMessageWhatsApp(texte, selectAngle.value);
    }
  });

  mettreAJourSuggestions();
  if (inputSujet && CONTENUS.length > 0) {
    inputSujet.value = CONTENUS[0].texte;
    btnGenerer.click();
  }

  document.getElementById("btn-copier-texte")?.addEventListener("click", () => {
    if (outputMessage && outputMessage.value) {
      navigator.clipboard.writeText(outputMessage.value).then(() => {
        alert("Message copié dans le presse-papier !");
      }).catch(() => {
        outputMessage.select();
        document.execCommand("copy");
        alert("Message copié !");
      });
    }
  });

  document.getElementById("btn-telecharger-img")?.addEventListener("click", () => {
    alert("Simulation de téléchargement du visuel PNG réussi !");
  });

  document.getElementById("btn-partager-wa")?.addEventListener("click", () => {
    if (outputMessage && outputMessage.value) {
      const url = `https://wa.me/?text=${encodeURIComponent(outputMessage.value)}`;
      window.open(url, "_blank");
    }
  });

  document.getElementById("btn-sauvegarder")?.addEventListener("click", () => {
    const texte = inputSujet.value.trim();
    const angle = selectAngle.value;
    const style = selectStyle.value;
    if (texte) {
      const success = saveFavori({ texte, angle, style });
      if (success) {
        alert("Sauvegardé dans vos favoris avec succès !");
      } else {
        alert("Ce message est déjà dans vos favoris.");
      }
    }
  });
}

function initialiserFavoris() {
  // Initialisation du conteneur favoris
}

function afficherFavoris() {
  const container = document.getElementById("container-favoris");
  if (!container) return;
  const favoris = getFavoris();

  if (favoris.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">Aucun favori enregistré pour le moment.</p>`;
    return;
  }

  container.innerHTML = favoris.map(f => `
    <div class="favoris-card">
      <p><strong>[${f.angle}]</strong> ${f.texte}</p>
      <div class="favoris-actions">
        <button class="btn-secondary btn-charger" data-id="${f.id}">Utiliser</button>
        <button class="btn-secondary btn-suppr" data-id="${f.id}" style="color: #dc3545;">Supprimer</button>
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".btn-charger").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      const favori = favoris.find(f => f.id === id);
      if (favori) {
        document.getElementById("nav-generateur").click();
        document.getElementById("select-angle").value = favori.angle;
        document.getElementById("select-style").value = favori.style || "gradient-blue";
        document.getElementById("select-style").dispatchEvent(new Event("change"));
        document.getElementById("input-sujet").value = favori.texte;
        document.getElementById("btn-generer").click();
      }
    });
  });

  container.querySelectorAll(".btn-suppr").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      removeFavori(id);
      afficherFavoris();
    });
  });
}

function initialiserConseils() {
  const container = document.getElementById("container-conseils");
  if (!container) return;
  container.innerHTML = CONSEILS.map(c => `
    <div class="conseil-card">
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
    </div>
  `).join("");
}
</script>