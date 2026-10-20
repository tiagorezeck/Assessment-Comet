import React from 'react';

export default function NextImage({
  src,
  alt = '',
  fill,
  className = '',
  priority,
  sizes,
  ...props
}: any) {
  return (
    <img
      src={src}
      alt={alt}
      className={`${fill ? 'absolute inset-0 h-full w-full object-contain' : ''} ${className}`}
      {...props}
    />
  );
}
