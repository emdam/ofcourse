import { normalizeWord } from "./game.js";

// Original flat vector plates. Exact matches only: no scenes or suggested answers.
const plates = {
  luna: '<path d="M148 35a63 63 0 1 0 21 111 65 65 0 0 1-21-111Z" fill="var(--yellow)"/>',
  mate: '<path d="m131 82 16-56 11 4-17 56" fill="var(--paper)"/><path d="M76 87c-13 19-19 36-13 58 6 24 27 36 57 36s51-12 57-36c6-22 0-39-13-58Z" fill="var(--yellow)"/><ellipse cx="120" cy="87" rx="44" ry="13" fill="var(--wine)"/><path d="m132 86 15-56 11 4-15 55" fill="var(--paper)"/>',
  pelota: '<circle cx="120" cy="110" r="69" fill="var(--yellow)"/><path d="M69 64c44 9 78 47 98 94M56 134c39-15 91-25 129-17M133 42c-17 33-24 79-14 137" fill="none"/>',
  llave: '<path d="M113 103a35 35 0 1 0-20 17l42 42 13-13 11 11 17-17-11-11 11-11-17-17-11 11-35-35Z" fill="var(--yellow)"/><circle cx="83" cy="79" r="11" fill="var(--paper)"/>',
  anteojos: '<path d="m51 91-10-24M189 91l10-24" fill="none"/><rect x="41" y="89" width="68" height="52" rx="19" fill="var(--pink)"/><rect x="131" y="89" width="68" height="52" rx="19" fill="var(--pink)"/><path d="M109 104q11-13 22 0" fill="none"/>',
  reloj: '<circle cx="120" cy="110" r="69" fill="var(--paper)"/><path d="M120 58v10m0 84v10m-52-52h10m84 0h10M120 78v32l25 16" fill="none"/><circle cx="120" cy="110" r="4" fill="var(--wine)"/>',
  helado: '<path d="m79 111 41 80 41-80Z" fill="var(--yellow)"/><path d="m91 132 35 43m25-43-30 41" fill="none"/><path d="M73 112a29 29 0 0 1 7-49 41 41 0 0 1 80 0 29 29 0 0 1 7 49Z" fill="var(--pink)"/>',
  paraguas: '<path d="M120 39v119c0 24 32 24 32 0" fill="none"/><path d="M45 113a75 75 0 0 1 150 0q-19-18-38 0-18-18-37 0-19-18-38 0-18-18-37 0Z" fill="var(--pink)"/><path d="M120 38c-23 17-36 42-38 75m38-75c23 17 36 42 37 75" fill="none"/>',
};
export function cardIllustration(word) {
  const plate = plates[normalizeWord(word)];
  return plate
    ? `<svg class="card-art" viewBox="0 0 240 220" fill="none" stroke="var(--wine)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${plate}</svg>`
    : "";
}
