import { Shimmer } from "react-shimmer";
import Image from "next/image";
import { useState } from "react";

interface props {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}
const LoadingImage = ({ src, alt, width, height }: props) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const containerClass =
    width && height
      ? `relative h-[${height}px] w-[${width}px]`
      : "relative h-full w-full";
  return (
    <div className={containerClass}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse rounded-t-20 bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300" />
      )}
      <Image
        src={src || "/testing.jpg"}
        alt={alt}
        // fill
        className={`rounded-t-20 object-fill transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        onLoadingComplete={() => setIsLoaded(true)}
        layout="fill" objectFit="cover"
      />
    </div>
  );
};

export default LoadingImage;
