import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import { visit } from "unist-util-visit";

type Size = { width: number; height: number };

type Node = {
  type: string;
  tagName?: string;
  name?: string;
  properties?: Record<string, unknown>;
  attributes?: { type: string; name: string; value: unknown }[];
};

const root = path.resolve(import.meta.dirname, "..");

// Remote images are measured once and the result is committed, so builds stay
// offline-safe and deterministic. New URLs are fetched and appended.
const cachePath = path.join(import.meta.dirname, "image-dimensions.json");

const readCache = (): Record<string, Size> =>
  fs.existsSync(cachePath)
    ? JSON.parse(fs.readFileSync(cachePath, "utf8"))
    : {};

const measure = async (source: string): Promise<Size | null> => {
  try {
    const bytes = source.startsWith("/")
      ? fs.readFileSync(path.join(root, "public", source))
      : new Uint8Array(await (await fetch(source)).arrayBuffer());
    const { width, height } = imageSize(bytes);
    return width && height ? { width, height } : null;
  } catch {
    return null;
  }
};

/**
 * Gives every MDX image (markdown `![]()` and `<BlogFigure src>`) its intrinsic
 * width and height, so the browser reserves the box before the file arrives.
 */
export function rehypeImageDimensions() {
  return async (tree: Node) => {
    const images: { node: Node; source: string }[] = [];

    visit(tree as never, (node: Node) => {
      if (node.type === "element" && node.tagName === "img") {
        const source = node.properties?.src;
        if (typeof source === "string") images.push({ node, source });
      }
      const jsx =
        node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
      if (jsx && (node.name === "img" || node.name === "BlogFigure")) {
        const source = node.attributes?.find((a) => a.name === "src")?.value;
        if (typeof source === "string") images.push({ node, source });
      }
    });

    if (images.length === 0) return;

    const cache = readCache();
    let changed = false;

    await Promise.all(
      images.map(async ({ node, source }) => {
        let size: Size | null | undefined = cache[source];
        if (!size) {
          size = await measure(source);
          if (size && !source.startsWith("/")) {
            cache[source] = size;
            changed = true;
          }
        }
        if (!size) return;

        if (node.type === "element") {
          node.properties = { ...node.properties, ...size };
          return;
        }
        // BlogFigure already uses `width` as a max-width cap.
        const [width, height] =
          node.name === "img"
            ? ["width", "height"]
            : ["intrinsicWidth", "intrinsicHeight"];
        node.attributes = [
          ...(node.attributes ?? []).filter(
            (a) => a.name !== width && a.name !== height,
          ),
          { type: "mdxJsxAttribute", name: width, value: String(size.width) },
          { type: "mdxJsxAttribute", name: height, value: String(size.height) },
        ];
      }),
    );

    if (changed) {
      const sorted = Object.fromEntries(
        Object.entries({ ...readCache(), ...cache }).sort(([a], [b]) =>
          a.localeCompare(b),
        ),
      );
      fs.writeFileSync(cachePath, `${JSON.stringify(sorted, null, 2)}\n`);
    }
  };
}
