/** Renders a pictogram from a slug in /public/pictograms or a data: URI photo. */
export function PictogramImage({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  const src = icon.startsWith("data:") ? icon : `/pictograms/${icon}.png`;
  // Decorative: the button's accessible name comes from its text label.
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      loading="lazy"
      className={className}
      style={icon.startsWith("data:") ? { objectFit: "cover" } : undefined}
    />
  );
}
