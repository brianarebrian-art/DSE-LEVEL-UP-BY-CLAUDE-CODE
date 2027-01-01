'use client'

import React from 'react'

export type IllustrationName = 'empty-state' | 'error-state' | 'study-desk' | 'method-flow'

export interface IllustrationProps {
  name: IllustrationName
  width?: number | string
  height?: number | string
  className?: string
  alt?: string
}

// Decorative illustrations are generated images (green-hoodie owl mascot),
// served from public/illustrations/generated-*.svg using the same embedded
// WebP convention as the rest of the site illustration assets. Hand-drawn
// SVG illustration was removed 2026-12-14 per owner request; functional
// icons, charts, diagrams and staff notation remain SVG elsewhere.
const GENERATED: Record<IllustrationName, string> = {
  'empty-state': '/illustrations/generated-study-desk.svg',
  'error-state': '/illustrations/generated-breathe.svg',
  'study-desk': '/illustrations/generated-study-desk.svg',
  'method-flow': '/illustrations/generated-explore.svg',
}

export function Illustration({
  name,
  width = 160,
  height = 120,
  className = '',
  alt,
}: IllustrationProps) {
  const src = GENERATED[name]
  if (!src) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? ''}
      aria-hidden={alt ? undefined : true}
      width={typeof width === 'number' ? width : undefined}
      height={typeof height === 'number' ? height : undefined}
      loading="lazy"
      decoding="async"
      className={`illustration generated-illustration inline-block shrink-0 rounded-2xl object-cover ${className}`.trim()}
      style={{
        width: typeof width === 'string' ? width : undefined,
        height: typeof height === 'string' ? height : undefined,
      }}
    />
  )
}

export default Illustration
