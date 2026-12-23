/** Foto já reduzida em WebP (/fotos/<nome>-<largura>.webp); outros endereços ficam como estão. */
export default function staticImageLoader({ src, width }: { src: string; width: number }): string {
  const file = /^\/img\/([^/]+)\.(jpe?g|png|webp)$/i.exec(src);
  return file ? `/fotos/${file[1]}.${file[2]!.toLowerCase()}-${width}.webp` : src;
}
