import { db } from "./index";
import { profiles, creations } from "./schema";
const existing = await db.select().from(profiles);
if (!existing.length) {
  const people = [
    {
      name: "Tom",
      location: "Barcelona / Europe",
      disciplines: "Designer · Visual artist · Music",
      bio: "Exploring the space between human intuition and digital possibility. Objects, images and the occasional happy accident.",
    },
    {
      name: "Aya",
      location: "Berlin / Europe",
      disciplines: "Art direction · 3D · Fashion",
      bio: "New forms for familiar feelings. An independent practice across art, objects and imagined worlds.",
    },
    {
      name: "Noah",
      location: "London / Europe",
      disciplines: "Photography · Architecture",
      bio: "Finding quiet moments in concrete landscapes.",
    },
  ];
  for (let i = 0; i < people.length; i++)
    await db
      .insert(profiles)
      .values({
        ...people[i],
        userId: `demo-${i}`,
        available: "Licensing · Creative collaborations · Brand projects",
        demo: true,
      });
  const all = await db.select().from(profiles);
  const works = [
    ["UNTITLED 03", "chrome", "3D", 0, "AI-ASSISTED", "Blender · Photoshop"],
    ["SOFT POWER", "red", "ART", 1, "HUMAN-MADE", "Textiles · Camera"],
    ["CONCRETE SILENCE", "arch", "PHOTOGRAPHY", 2, "HUMAN-MADE", "Camera · Lightroom"],
    ["AFTER HOURS", "poster", "DESIGN", 0, "HUMAN-MADE", "Illustrator · Photoshop"],
    ["CHROMATIC STUDY", "blue", "3D", 1, "HUMAN-MADE", "Sculpture · Camera"],
    ["A DIFFERENT KIND OF DREAM", "orange", "ART", 1, "HUMAN-MADE", "Sculpture · Camera"],
  ];
  for (const [title, asset, category, p, ai, tools] of works)
    await db
      .insert(creations)
      .values({
        profileId: all[Number(p)].id,
        title: String(title),
        description:
          "Illustrative artwork in a fictional demo profile. The displayed creator, tools and rights are sample metadata, not claims about the source artwork. This example cannot be licensed on SELF.",
        category: String(category),
        asset: `/images/${asset}.jpg`,
        mediaType: "image/jpeg",
        ai: String(ai),
        tools: String(tools),
        personal: true,
        commercial: true,
        remix: true,
        training: false,
        price: 150,
        exclusivePrice: 1500,
        createdAt: "2026-10-05T12:00:00.000Z",
        demo: true,
      });
}
console.log("Demo records ready");
