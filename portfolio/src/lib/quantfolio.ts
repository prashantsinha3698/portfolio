export const QUANTFOLIO_DEMO = "https://quantfolio-prashant-project.vercel.app/";
export const QUANTFOLIO_REPO = "https://github.com/prashantsinha3698/quantfolio";

/** The picture on the cards that grows into the one at the top of the case study. */
export const quantfolioShot = (isDe: boolean) => ({
  id: "quantfolio",
  src: "/projects/quantfolio/optimizer.webp",
  width: 1920,
  height: 1170,
  alt: isDe
    ? "Der Optimierer in Quantfolio: links die Effizienzgrenze mit einem gewählten Punkt in Gold, rechts, wie sich diese Mischung auf die fünf Fonds verteilt."
    : "The optimizer in Quantfolio: the efficient frontier on the left with one chosen point in gold, and on the right how that mix is split between the five funds.",
});
