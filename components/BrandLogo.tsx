'use client';

import React from 'react';
import { BrandId } from '@/types/quiz';

interface BrandLogoProps {
  brand: BrandId;
  primaryColor?: string;
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  brand,
  inverted = false,
  compact = false,
}: BrandLogoProps) {
  if (brand === 'dinfacil') {
    return (
      <div
        className={`inline-flex items-center select-none ${
          inverted ? 'bg-white px-2.5 py-1 rounded-lg shadow-xs' : ''
        }`}
        aria-label="DinFácil"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/dinfacil.png"
          alt="DinFácil"
          className={`${
            compact ? 'h-6' : 'h-7'
          } w-auto object-contain ${inverted ? '' : 'mix-blend-multiply'}`}
        />
      </div>
    );
  }

  // ClearCreditPath official "ccp." serif wordmark with signature royal blue period
  return (
    <div
      className="inline-flex items-baseline gap-2 select-none"
      aria-label="ClearCreditPath"
    >
      <span
        className={`font-serif font-bold tracking-[-0.04em] leading-none inline-flex items-baseline ${
          compact ? 'text-[26px]' : 'text-[30px]'
        }`}
        style={{
          fontFamily: 'Georgia, "Times New Roman", Times, serif',
          color: inverted ? '#FFFFFF' : '#0A0A0A',
        }}
      >
        ccp
        <span
          className="inline-block rounded-full ml-[1.5px]"
          style={{
            width: compact ? 6 : 7,
            height: compact ? 6 : 7,
            backgroundColor: inverted ? '#60A5FA' : '#2563EB',
            transform: 'translateY(-1px)',
          }}
          aria-hidden="true"
        />
      </span>
      {!compact && (
        <span
          className="text-[11px] font-sans font-semibold tracking-tight"
          style={{
            color: inverted ? 'rgba(255,255,255,0.78)' : '#64748B',
          }}
        >
          ClearCreditPath
        </span>
      )}
    </div>
  );
}
