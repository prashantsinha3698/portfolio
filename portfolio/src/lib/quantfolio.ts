/** The picture on the cards that grows into the one at the top of the case study. */
export const quantfolioShot = (isDe: boolean) => ({
  id: "quantfolio",
  src: "/projects/quantfolio/optimizer.png",
  width: 1920,
  height: 960,
  alt: isDe
    ? "Der Optimierer in Quantfolio: Einstellungen links, rechts die Effizienzgrenze mit dem aktuellen Portfolio, der geringsten Volatilität und der höchsten Sharpe-Ratio."
    : "The optimizer in Quantfolio: settings on the left, and the efficient frontier with the current portfolio, the lowest volatility and the highest Sharpe ratio on the right.",
});
