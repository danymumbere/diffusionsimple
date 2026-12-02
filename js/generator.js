// js/generator.js — Génération de messages
import { CONTENUS } from "./data.js";

export function genererMessageWhatsApp(sujet, angle) {
  const accroches = {
    encouragement: "✨ *Pensée d'encouragement du jour* :\n\n",
    paix: "🌿 *Moment de sérénité* :\n\n",
    sagesse: "💡 *Sagesse & Réflexion* :\n\n",
    amour: "❤️ *Partage d'amour & fraternité* :\n\n",
    espoir: "🌅 *Graine d'espoir pour aujourd'hui* :\n\n"
  };
  const prefixe = accroches[angle] || "🌟 *Message partagé* :\n\n";
  return `${prefixe}${sujet}\n\n*Diffusé avec DiffusionSimple*`;
}

export function getContenusParAngle(angleId) {
  return CONTENUS.filter(c => c.angle === angleId);
}
