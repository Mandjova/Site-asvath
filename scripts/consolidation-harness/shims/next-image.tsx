import React from "react";
export default function Image({ src, alt, width, height, priority, sizes, loading, ...rest }: any) { return <img src={src} alt={alt} width={width} height={height} {...rest} />; }
