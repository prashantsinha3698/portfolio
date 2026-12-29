/**
 * ScoreDeck's links. The download address is on the main site and always leads to the .dmg of the
 * newest GitHub release, so nothing here changes when a version ships.
 */
/** With "www", the address that is served: the bare domain redirects to it. */
export const MAIN_SITE = "https://www.prashantsinha.dev";
export const SCOREDECK_PAGE = `${MAIN_SITE}/apps/score-deck`;
export const SCOREDECK_DOWNLOAD = `${SCOREDECK_PAGE}/download`;

/** The picture on the cards that grows into the one at the top of the case study. */
export const scoredeckShot = (isDe: boolean) => ({
  id: "scoredeck",
  src: "/projects/scoredeck/hero.png",
  width: 1920,
  height: 960,
  alt: isDe
    ? "ScoreDeck auf einem Mac: Spielstand in der Menüleiste, ein Tor an der Notch, das Fenster mit einem Cricket-Spiel und ein Widget."
    : "ScoreDeck on a Mac: the score in the menu bar, a goal at the notch, the window with a cricket match and a widget.",
});
