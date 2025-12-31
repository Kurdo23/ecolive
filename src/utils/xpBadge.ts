/**
 * Retourne un badge emoji correspondant au niveau d'expérience (XP) d'un utilisateur.
 *
 * 🌱 : XP < 50
 * 🌿 : 50 ≤ XP < 150
 * 🌳 : 150 ≤ XP < 300
 * 🌲 : XP ≥ 300
 *
 * @param xp - Le nombre de points d'expérience de l'utilisateur
 * @returns Un emoji représentant le badge
 */
export function getXpBadge(xp: number): string {
    if (xp < 50) return "🌱";
    if (xp < 150) return "🌿";
    if (xp < 300) return "🌳";
    return "🌲";
}
