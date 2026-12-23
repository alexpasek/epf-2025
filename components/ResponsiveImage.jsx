import { responsiveImage, intrinsicImageSize, DEFAULT_IMAGE_SIZES } from '@/lib/responsiveImages';

export function responsiveImageProps(src) {
  const original = typeof src === 'string' ? src : src?.src;
  const entry = responsiveImage(src);
  const intrinsic = intrinsicImageSize(src);
  return {
    src: entry?.src || original,
    'data-image-source': original,
    width: intrinsic?.width || src?.width,
    height: intrinsic?.height || src?.height,
    srcSet: entry?.variants.map(v => `${v.src} ${v.width}w`).join(', '),
    sizes: entry ? DEFAULT_IMAGE_SIZES : undefined,
    decoding: 'async',
  };
}

// Native, server-renderable images with prebuilt variants; no image optimizer endpoint.
export default function ResponsiveImage({
  src, alt = '', width, height, sizes, srcSet, loading, priority, fetchPriority,
  fill, style, decoding = 'async', unoptimized, quality, loader, placeholder,
  blurDataURL, ...props
}) {
  const image = responsiveImageProps(src);
  const fallbackSizes = loading === "lazy" && /h-(?:32|40|48|56|64)\b|h-\[\d+px\]|aspect-video/.test(props.className || "")
    ? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
    : DEFAULT_IMAGE_SIZES;
  const imageStyle = fill
    ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }
    : style;
  return <img
    {...props}
    {...image}
    alt={alt}
    width={width || image.width}
    height={height || image.height}
    srcSet={image.srcSet || srcSet}
    sizes={image.srcSet ? (sizes || fallbackSizes) : sizes}
    loading={priority ? 'eager' : loading}
    fetchPriority={priority ? 'high' : fetchPriority}
    decoding={decoding}
    style={imageStyle}
  />;
}

// Preserve Next Image's lazy default at migrated Next Image call sites.
export function NextResponsiveImage(props) {
  return <ResponsiveImage loading="lazy" {...props} />;
}
