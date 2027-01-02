// File names of the images and videos the chat, cards and local browser show inline. One rule for all of them:
// formats the browser displays directly (SVG and AVIF included, as the local browser's thumbnails already know).
export const IMAGE_RE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
export const VIDEO_RE = /\.(mp4|webm|mov)$/i;
export const MEDIA_RE = /\.(mp4|webm|mov|png|jpe?g|gif|webp|avif|svg)$/i;

export const isImagePath = (p: string) => IMAGE_RE.test(p);
export const isVideoPath = (p: string) => VIDEO_RE.test(p);
export const isMediaPath = (p: string) => MEDIA_RE.test(p);
