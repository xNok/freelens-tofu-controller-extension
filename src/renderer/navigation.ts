import type { Renderer } from "@freelensapp/extensions";

export const PAGE_IDS = {
  overview: "tofu-overview",
  terraforms: "tofu-terraforms",
  newTerraform: "tofu-new",
} as const;

export type PageId = (typeof PAGE_IDS)[keyof typeof PAGE_IDS];

export function pageUrl(extension: Pick<Renderer.LensExtension, "sanitizedExtensionId">, pageId: PageId): string {
  return `/extension/${extension.sanitizedExtensionId}/${pageId}`;
}
