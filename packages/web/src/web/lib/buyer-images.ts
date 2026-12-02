import type { Work } from "../queries/creative";

/** Stable for a visit, reshuffled on the next mount; URL refreshes do not move the art. */
export function buyerImages(works: Work[], seed: number): Work[] {
  const images = works.filter((work) => !work.demo && !work.hidden && !work.creator.demo && work.mediaType.startsWith("image/") && Boolean(work.url)).sort((a, b) => a.id - b.id);
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = images.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [images[i], images[j]] = [images[j], images[i]];
  }
  return images;
}