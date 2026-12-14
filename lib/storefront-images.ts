export function getOptimizedImageUrl(source: string, width: number) {
  if (!source.startsWith("https://res.cloudinary.com/")) return source;

  const uploadMarker = "/upload/";
  const uploadIndex = source.indexOf(uploadMarker);
  if (uploadIndex < 0) return source;

  const afterUpload = uploadIndex + uploadMarker.length;
  const nextSegmentEnd = source.indexOf("/", afterUpload);
  const firstSegment = source.slice(afterUpload, nextSegmentEnd < 0 ? undefined : nextSegmentEnd);
  const hasTransform = firstSegment.includes(",") || /^(?:f|q|w|h|c|dpr|e|g|ar|b|fl)_/.test(firstSegment);
  const transformation = `f_auto,q_auto,w_${width},c_limit/`;
  return hasTransform
    ? source
    : `${source.slice(0, afterUpload)}${transformation}${source.slice(afterUpload)}`;
}
