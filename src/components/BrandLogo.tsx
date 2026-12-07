import React from 'react';
import { COMPANY_INFO } from '../config/company';

export type BrandLogoVariant = 'header' | 'mobileMenu' | 'hero' | 'footer' | 'loading';

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  withSheen?: boolean;
  className?: string;
}

const VARIANT_WRAPPER_CLASSES: Record<BrandLogoVariant, string> = {
  header: 'relative inline-flex items-center justify-center h-10 sm:h-11 w-[140px] sm:w-[165px]',
  mobileMenu: 'relative inline-flex items-center justify-center h-14 w-[180px]',
  hero: 'relative inline-flex items-center justify-center w-[70%] sm:w-[58%] md:w-[430px] lg:w-[490px] max-w-[520px] aspect-[3/2] mx-auto',
  footer: 'relative inline-flex items-center justify-center h-14 sm:h-16 w-[185px] sm:w-[210px]',
  loading: 'relative inline-flex items-center justify-center w-[68%] max-w-[320px] aspect-[3/2]',
};

const VARIANT_DROP_SHADOW: Record<BrandLogoVariant, string> = {
  header: 'drop-shadow-[0_2px_10px_rgba(124,58,237,0.28)]',
  mobileMenu: 'drop-shadow-[0_2px_12px_rgba(124,58,237,0.3)]',
  hero: 'drop-shadow-[0_0_22px_rgba(139,92,246,0.34)] drop-shadow-[0_0_10px_rgba(34,211,238,0.22)]',
  footer: 'drop-shadow-[0_2px_10px_rgba(124,58,237,0.25)]',
  loading: 'drop-shadow-[0_0_20px_rgba(139,92,246,0.36)] drop-shadow-[0_0_10px_rgba(34,211,238,0.22)]',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  withSheen = variant === 'hero' || variant === 'loading',
  className = '',
}) => {
  const logoSrc = COMPANY_INFO.officialLogoPath;

  return (
    <span className={`${VARIANT_WRAPPER_CLASSES[variant]} ${className}`.trim()}>
      <img
        src={logoSrc}
        alt="ONOFRE'S CELL — Acessórios e Assistência Técnica"
        width={1536}
        height={1024}
        decoding="async"
        className={`w-full h-full object-contain block select-none ${VARIANT_DROP_SHADOW[variant]}`}
      />

      {withSheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            maskImage: `url(${logoSrc})`,
            WebkitMaskImage: `url(${logoSrc})`,
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
          }}
        >
          <span
            className="block w-full h-full animate-logo-sheen"
            style={{
              background:
                'linear-gradient(108deg, transparent 0%, transparent 32%, rgba(168, 85, 247, 0.36) 43%, rgba(255, 255, 255, 0.65) 50%, rgba(34, 211, 238, 0.42) 57%, transparent 68%, transparent 100%)',
              mixBlendMode: 'screen',
            }}
          />
        </span>
      )}
    </span>
  );
};
