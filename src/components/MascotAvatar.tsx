export type MascotId = 'dog' | 'cat' | 'fox' | 'owl' | 'rabbit' | 'axolotl';

export interface MascotOption {
  id: MascotId;
  animal: string;
  defaultName: string;
  bgClass: string;
}

export const MASCOT_OPTIONS: MascotOption[] = [
  { id: 'dog', animal: 'Perro', defaultName: 'Firulais', bgClass: 'bg-info-soft' },
  { id: 'cat', animal: 'Gato', defaultName: 'Michi', bgClass: 'bg-brand-soft' },
  { id: 'fox', animal: 'Zorro', defaultName: 'Zorri', bgClass: 'bg-warning-soft' },
  { id: 'owl', animal: 'Búho', defaultName: 'Bubo', bgClass: 'bg-success-soft' },
  { id: 'rabbit', animal: 'Conejo', defaultName: 'Copo', bgClass: 'bg-surface-muted' },
  { id: 'axolotl', animal: 'Ajolote', defaultName: 'Xolo', bgClass: 'bg-danger-soft' },
];

export function MascotAvatar({
  mascotId,
  size = 36,
}: {
  mascotId: MascotId;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {mascotId === 'dog' && (
        <g>
          {/* Orejas triangulares Shiba */}
          <path d="M10.5 22L13.5 8.5L22 16.5Z" fill="#D97724" />
          <path d="M37.5 22L34.5 8.5L26 16.5Z" fill="#D97724" />
          <path d="M12.5 19L14.3 11.8L19.5 16.5Z" fill="#FDE6C4" />
          <path d="M35.5 19L33.7 11.8L28.5 16.5Z" fill="#FDE6C4" />
          {/* Cabeza Shiba */}
          <ellipse cx="24" cy="26" rx="14.5" ry="12.5" fill="#E68A32" />
          {/* Mejillas crema características del Shiba */}
          <path
            d="M9.8 26.5C11.8 33.5 17.5 38.2 24 38.5C30.5 38.2 36.2 33.5 38.2 26.5C33.5 24.5 28.5 27 24 30C19.5 27 14.5 24.5 9.8 26.5Z"
            fill="#FAF7F2"
          />
          {/* Cejas crema */}
          <ellipse cx="18.2" cy="19.5" rx="2.1" ry="1.2" fill="#FAF7F2" />
          <ellipse cx="29.8" cy="19.5" rx="2.1" ry="1.2" fill="#FAF7F2" />
          {/* Ojos */}
          <circle cx="18.5" cy="23.2" r="2.1" fill="#1B2433" />
          <circle cx="29.5" cy="23.2" r="2.1" fill="#1B2433" />
          <circle cx="19.1" cy="22.5" r="0.7" fill="#FFFFFF" />
          <circle cx="30.1" cy="22.5" r="0.7" fill="#FFFFFF" />
          {/* Nariz y sonrisa */}
          <ellipse cx="24" cy="27.5" rx="2.5" ry="1.8" fill="#1B2433" />
          <path d="M21.2 31.2C22.6 32.8 25.4 32.8 26.8 31.2" stroke="#1B2433" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      )}

      {mascotId === 'cat' && (
        <g>
          <path d="M11 22L13 9L22 16Z" fill="#475569" />
          <path d="M37 22L35 9L26 16Z" fill="#475569" />
          <path d="M13 19L14.3 12.2L19.5 16.5Z" fill="#FDA4AF" />
          <path d="M35 19L33.7 12.2L28.5 16.5Z" fill="#FDA4AF" />
          <ellipse cx="24" cy="26" rx="14" ry="12.5" fill="#64748B" />
          <ellipse cx="24" cy="29.5" rx="7.5" ry="5.5" fill="#FAF7F2" />
          <circle cx="18.5" cy="23.5" r="2.2" fill="#1B2433" />
          <circle cx="29.5" cy="23.5" r="2.2" fill="#1B2433" />
          <circle cx="19.2" cy="22.8" r="0.7" fill="#FFFFFF" />
          <circle cx="30.2" cy="22.8" r="0.7" fill="#FFFFFF" />
          <path d="M22.2 27.5H25.8L24 29.5Z" fill="#FB7185" />
          <path d="M12 27H17M12 30H17M31 27H36M31 30H36" stroke="#CBD5E1" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}

      {mascotId === 'fox' && (
        <g>
          <path d="M10 21L13 8L22 16Z" fill="#C2591C" />
          <path d="M38 21L35 8L26 16Z" fill="#C2591C" />
          <ellipse cx="24" cy="26" rx="14.5" ry="12" fill="#DF6D27" />
          <path d="M10.5 26.5C13 33 18 37.5 24 38C30 37.5 35 33 37.5 26.5C32 25 28 28 24 31C20 28 16 25 10.5 26.5Z" fill="#FAF7F2" />
          <circle cx="18.5" cy="23.5" r="2.1" fill="#1B2433" />
          <circle cx="29.5" cy="23.5" r="2.1" fill="#1B2433" />
          <circle cx="24" cy="30" r="2.3" fill="#1B2433" />
        </g>
      )}

      {mascotId === 'owl' && (
        <g>
          <path d="M12 16L10 10L18 14Z" fill="#0B7A55" />
          <path d="M36 16L38 10L30 14Z" fill="#0B7A55" />
          <circle cx="24" cy="25" r="14" fill="#126E4F" />
          <circle cx="18" cy="23" r="6" fill="#FAF7F2" />
          <circle cx="30" cy="23" r="6" fill="#FAF7F2" />
          <circle cx="18" cy="23" r="2.6" fill="#1B2433" />
          <circle cx="30" cy="23" r="2.6" fill="#1B2433" />
          <circle cx="18.8" cy="22" r="0.8" fill="#FFFFFF" />
          <circle cx="30.8" cy="22" r="0.8" fill="#FFFFFF" />
          <path d="M22 26.5H26L24 30.5Z" fill="#F2A65A" />
        </g>
      )}

      {mascotId === 'rabbit' && (
        <g>
          <ellipse cx="18" cy="13" rx="3.8" ry="9.5" transform="rotate(-8 18 13)" fill="#E4DED2" />
          <ellipse cx="30" cy="13" rx="3.8" ry="9.5" transform="rotate(8 30 13)" fill="#E4DED2" />
          <ellipse cx="18" cy="13.5" rx="1.8" ry="6.5" transform="rotate(-8 18 13.5)" fill="#FDA4AF" />
          <ellipse cx="30" cy="13.5" rx="1.8" ry="6.5" transform="rotate(8 30 13.5)" fill="#FDA4AF" />
          <circle cx="24" cy="28" r="12.5" fill="#FAF7F2" />
          <circle cx="19" cy="26" r="2" fill="#1B2433" />
          <circle cx="29" cy="26" r="2" fill="#1B2433" />
          <ellipse cx="24" cy="29.5" rx="2" ry="1.5" fill="#FB7185" />
          <path d="M21.5 32.5C22.8 33.8 25.2 33.8 26.5 32.5" stroke="#6B6558" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {mascotId === 'axolotl' && (
        <g>
          <path d="M10 19L5 16M9 23L4 23M10 27L5 30" stroke="#C0273D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M38 19L43 16M39 23L44 23M38 27L43 30" stroke="#C0273D" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="24" cy="25" rx="13.5" ry="11.5" fill="#FBCFE8" />
          <circle cx="18" cy="23.5" r="2" fill="#1B2433" />
          <circle cx="30" cy="23.5" r="2" fill="#1B2433" />
          <circle cx="15" cy="27.5" r="2" fill="#F472B6" opacity="0.55" />
          <circle cx="33" cy="27.5" r="2" fill="#F472B6" opacity="0.55" />
          <path d="M20 27.5C22 29.8 26 29.8 28 27.5" stroke="#9D174D" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
