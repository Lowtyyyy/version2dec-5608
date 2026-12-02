import { buyerImages } from "../packages/web/src/web/lib/buyer-images";
import type { Work } from "../packages/web/src/web/queries/creative";

const source = (await Bun.file("/tmp/mesh-buyer-creations.json").json()).json as Work[];
const live = source.filter((work) => !work.demo && !work.creator.demo);
if (live.length !== 6 || live.some((work) => work.profileId !== 5)) throw new Error("Live fixture changed; recheck expectations");
const future = { ...live[0], id: 1000, profileId: 1000, creator: { ...live[0].creator, id: 1000, name: "Mock future creator" } };
const pool = [...source, future, { ...future, id: 1001, hidden: true }, { ...future, id: 1002, demo: true }, { ...future, id: 1003, mediaType: "video/mp4" }, { ...future, id: 1004, creator: { ...future.creator, demo: true } }];
const selected = buyerImages(pool, 123);
if (selected.length !== 7 || !selected.some((work) => work.id === 1000)) throw new Error("Future inclusion or filtering failed");
const ids = (works: Work[]) => works.map((work) => work.id).join(",");
if (ids(selected) !== ids(buyerImages([...pool].reverse(), 123))) throw new Error("Refetch ordering moved images");
if (ids(selected) === ids(buyerImages(pool, 456))) throw new Error("Visits did not shuffle");
const refreshed = buyerImages(pool.map((work) => ({ ...work, url: `${work.url}&refreshed=true` })), 123);
if (ids(selected) !== ids(refreshed) || !refreshed.every((work) => work.url.endsWith("refreshed=true"))) throw new Error("URL refresh failed");
if (buyerImages([], 123).length) throw new Error("Empty pool invented images");
console.log("Selection: all six Lowty images, future inclusion, hidden/demo/non-image filtering, per-visit shuffle and stable refreshed URLs passed.");