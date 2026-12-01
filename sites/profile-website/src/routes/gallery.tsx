import BlurFade from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { createFileRoute } from "@tanstack/react-router";
import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";

const PAGE_URL = `${DATA.url}/gallery`;
const PAGE_TITLE = `Photos | ${DATA.name}`;
const PAGE_DESCRIPTION =
  "Hackathons, meetups and one very long flight, in the order they happened.";

type Photo = (typeof DATA.achievements)[number];

const years = DATA.achievements.reduce<{ year: string; photos: Photo[] }[]>(
  (groups, photo) => {
    const year = photo.dates.match(/\d{4}/)?.[0] ?? "";
    const group = groups.find((entry) => entry.year === year);
    if (group) {
      group.photos.push(photo);
    } else {
      groups.push({ year, photos: [photo] });
    }
    return groups;
  },
  [],
);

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
  const timeline = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timeline,
    offset: ["start 70%", "end 70%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
  });

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-8 pb-24">
        <header className="mb-16 flex flex-col items-center gap-5 text-center">
          <BlurFade>
            <h1 className="text-4xl font-extrabold tracking-tighter sm:text-6xl">
              Where I've been
            </h1>
          </BlurFade>
          <BlurFade delay={0.08}>
            <p className="max-w-xl text-muted-foreground md:text-lg">
              {PAGE_DESCRIPTION}
            </p>
          </BlurFade>
        </header>

        <div ref={timeline} className="relative flex flex-col gap-8">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-[6px] w-0.5 bg-border md:left-1/2 md:-translate-x-1/2"
          >
            <motion.div
              className="h-full w-full origin-top bg-foreground"
              style={{ scaleY: progress }}
            />
          </div>
          {years.map((group) => (
            <section key={group.year} className="relative flex flex-col gap-8">
              <motion.h2
                className="self-start bg-background py-2 pl-8 text-5xl font-extrabold tracking-tighter text-foreground md:self-center md:px-5 md:text-7xl"
                initial={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
                whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {group.year}
              </motion.h2>
              <div className="flex flex-col gap-10 md:gap-0">
                {group.photos.map((photo, index) => (
                  <TimelineEntry
                    key={photo.image}
                    photo={photo}
                    side={index % 2 === 0 ? "left" : "right"}
                    first={index === 0}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </MotionConfig>
  );
}

function TimelineEntry({
  photo,
  side,
  first,
}: {
  photo: Photo;
  side: "left" | "right";
  first: boolean;
}) {
  const month = photo.dates.replace(/\d{4}/, "").trim();
  const placement = side === "left" ? "md:mr-auto" : "md:ml-auto";
  const overlap = first ? "" : "md:-mt-40";
  const dot =
    side === "left" ? "md:left-auto md:-right-[47px]" : "md:-left-[47px]";

  return (
    <motion.article
      className={`group relative pl-8 md:w-[calc(50%-40px)] md:pl-0 ${placement} ${overlap}`}
      initial={{
        opacity: 0,
        x: side === "left" ? -32 : 32,
        filter: "blur(6px)",
      }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span
        aria-hidden="true"
        className={`absolute left-0 top-6 size-3.5 rounded-full bg-foreground ring-[5px] ring-muted ${dot}`}
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          delay: 0.25,
          type: "spring",
          stiffness: 400,
          damping: 18,
        }}
      />
      <div className="overflow-hidden rounded-xl">
        <img
          className="h-56 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] sm:h-72"
          src={photo.image}
          alt={photo.title}
          width={600}
          height={300}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-semibold">{photo.title}</h3>
        <p className="text-sm text-muted-foreground">
          {photo.location}
          {month ? ` · ${month}` : ""}
        </p>
      </div>
      {"description" in photo && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {photo.description}
        </p>
      )}
    </motion.article>
  );
}
