import { DATA } from "@/data/resume";
import { createFileRoute } from "@tanstack/react-router";

const PAGE_URL = `${DATA.url}/gallery`;
const PAGE_TITLE = `Photos | ${DATA.name}`;
const PAGE_DESCRIPTION =
  "Photos from hackathons, meetups and trips I've been part of.";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESCRIPTION },
    ],
    links: [
      { rel: "canonical", href: PAGE_URL },
      {
        rel: "alternate",
        type: "text/markdown",
        href: `${DATA.url}/gallery.md`,
      },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  return (
    <main className="mx-8 pb-20">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl">
          Photos
        </h1>
        <p className="mt-2 text-muted-foreground">{PAGE_DESCRIPTION}</p>
      </header>
      <div className="grid gap-8 sm:grid-cols-2">
        {DATA.achievements.map((photo) => (
          <figure key={photo.image} className="space-y-2">
            <img
              className="aspect-[4/3] w-full rounded-lg border object-cover"
              src={photo.image}
              alt={photo.title}
              width={600}
              height={450}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="text-sm">
              <span className="font-medium">{photo.title}</span>
              <span className="text-muted-foreground">
                {" "}
                · {photo.location} · {photo.dates}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
