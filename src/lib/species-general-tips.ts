/**
 * Static "General Tips" content for the /species screen's tips panel
 * (accordion on mobile, sidebar panel on desktop per the plan). Not
 * DB-backed — hardcoded content, edited by shipping a new deploy.
 */
export interface GeneralTip {
  title: string;
  body: string;
}

export const SPECIES_GENERAL_TIPS: GeneralTip[] = [
  {
    title: "Egg Storage",
    body: "55–65°F, pointy end down, 70–80% humidity. Turn twice daily. Best under 7 days. Turkey max 8 days. Chicken max 10 days.",
  },
  {
    title: "Pre-Warming",
    body: "Bring eggs to room temperature 4–6 hours before setting to prevent condensation forming inside incubator.",
  },
  {
    title: "Turning",
    body: "3–5 times daily, always an odd number of turns so the egg never sits on the same side overnight. Stop turning at lockdown.",
  },
  {
    title: "Clear Eggs at Candle",
    body: "No veins visible = infertile or very early quit. Remove immediately, this is a bacteria bomb waiting to explode.",
  },
  {
    title: "Blood Ring at Candle",
    body: "Ring of blood with no embryo = early embryo death. Remove immediately. Different from a live embryo's blood vessels.",
  },
  {
    title: "Dead in Shell",
    body: "Developed embryo that didn't hatch. Most common causes: wrong humidity at lockdown, temperature spike during incubation, turning stopped too early.",
  },
  {
    title: "Do Not Assist Pip",
    body: "Pipping through the shell strengthens the chick/poult. Only assist after 24 hours of no movement post-pip and with great caution. Premature assistance is fatal.",
  },
  {
    title: "Lockdown",
    body: "Stop turning, raise humidity, do not open the incubator. The last 3 days are critical. Every time you open the incubator, humidity crashes.",
  },
];
