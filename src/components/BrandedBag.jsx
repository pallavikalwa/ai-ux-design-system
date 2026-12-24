/**
 * Renders the QuickAI bag image (/images/bag.png) exactly as supplied.
 * The logo is printed on the bag image itself, so no badge or icon is added.
 * The PNG has a transparent background and is drawn with object-contain.
 */
export default function BrandedBag({
  alt = 'QuickAI Bag',
  className = 'h-full w-full',
  imgClassName = '',
}) {
  return (
    <img
      src="/images/bag.png"
      alt={alt}
      draggable={false}
      className={`h-full w-full select-none bg-transparent object-contain ${className} ${imgClassName}`}
    />
  )
}
