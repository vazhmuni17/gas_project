import { useEffect, useState } from "react";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackHeight?: string; // e.g. "h-[350px]"
  placeholderText?: string; // custom text, e.g. "Replace with Image"
}

export function SafeImage({
  src,
  alt,
  className = "",
  style,
  fallbackHeight,
  placeholderText,
  ...props
}: SafeImageProps) {
  const [error, setError] = useState(false);

  useEffect(() => {
    // Reset error state if src changes
    setError(false);
  }, [src]);

  if (error || !src) {
    const resolvedPlaceholderText = placeholderText || `Replace with ${src || "Image"}`;

    const classesList = className.split(" ");
    const isAbsolute = classesList.includes("absolute");

    const containerClasses = isAbsolute
      ? `flex items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[10px] font-bold text-center p-2 uppercase leading-tight ${className}`
      : `flex items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400 text-[10px] font-bold text-center p-2 uppercase leading-tight ${fallbackHeight || "h-[350px] w-full"} ${className}`;

    return (
      <div className={containerClasses} style={style}>
        {resolvedPlaceholderText}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className={className}
      style={style}
      {...props}
    />
  );
}
