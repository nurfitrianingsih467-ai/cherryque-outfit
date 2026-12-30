import React, { useEffect, useState } from 'react';
import { GarmentArtwork } from './GarmentArtwork';

interface ProductVisualProps {
  imageUrl?: string;
  artworkKey: string;
  name: string;
  primaryColor?: string;
  useColorOverride?: boolean;
  className?: string;
  imageStyle?: React.CSSProperties;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  artworkKey,
  name,
  primaryColor,
  useColorOverride = false,
  className = '',
  imageStyle,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  // If the product has a real studio photo or Admin-uploaded photo and user isn't previewing a different swatch color on an illustration
  const showRealPhoto = Boolean(imageUrl) && !imgFailed && !useColorOverride;

  if (showRealPhoto) {
    const fitClass = className.includes('object-contain') ? '' : 'object-cover object-center';
    return (
      <img
        src={imageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={imageStyle}
        className={`w-full h-full ${fitClass} ${className}`}
      />
    );
  }

  return (
    <GarmentArtwork
      artworkKey={artworkKey}
      primaryColor={primaryColor}
      label={name}
      className={className}
    />
  );
};
