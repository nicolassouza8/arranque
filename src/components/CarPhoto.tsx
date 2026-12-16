interface Props {
  src?: string;
  alt: string;
  className?: string;
}

/** Foto do carro ou um placeholder desenhado quando o anúncio não tem foto. */
export function CarPhoto({ src, alt, className }: Props) {
  if (src) return <img src={src} alt={alt} className={`car-photo ${className ?? ''}`} loading="lazy" />;
  return (
    <div className={`car-photo car-photo--empty ${className ?? ''}`} role="img" aria-label={`${alt} (sem foto)`}>
      <svg viewBox="0 0 120 60" aria-hidden="true">
        <path
          d="M12 40c0-4 2-7 6-8l14-3 12-10c3-2 6-3 10-3h20c4 0 7 1 10 4l9 9 10 2c4 1 5 4 5 8v5H12z"
          fill="currentColor"
          opacity=".18"
        />
        <circle cx="32" cy="46" r="7" fill="currentColor" opacity=".35" />
        <circle cx="90" cy="46" r="7" fill="currentColor" opacity=".35" />
      </svg>
      <span>Sem foto</span>
    </div>
  );
}
