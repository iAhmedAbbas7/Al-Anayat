import { pages } from "@/content/pages";
import { heroShareImage, shareImageContentType, shareImageSize } from "@/lib/share-image";

const image = heroShareImage(pages.industries);

export const alt = image.alt;
export const size = shareImageSize;
export const contentType = shareImageContentType;

export default image.render;
