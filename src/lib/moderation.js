// Premier filtre, côté navigateur : il évite les insultes les plus courantes.
// Il ne remplace pas la modération humaine (signalement, suppression, mise en sourdine).
// Liste à compléter avec le client.
const blocked = ['connard', 'connasse', 'salope', 'pute', 'encule', 'fdp', 'ntm', 'pd', 'negre', 'bougnoule', 'chinetoque', 'youpin', 'tapette', 'nique ta mere', 'fils de pute']

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

export function hasBlockedWord(text) {
  const t = ` ${normalize(text)} `
  return blocked.some((w) => t.includes(` ${w} `) || t.includes(` ${w}s `))
}
