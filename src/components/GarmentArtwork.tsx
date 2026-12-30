import React from 'react';

interface GarmentArtworkProps {
  artworkKey: string;
  primaryColor?: string;
  className?: string;
  label?: string;
}

function adjustHex(hex: string, amount: number): string {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex.slice(1) : 'F4C6D5';
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getBackdrop(key: string): { from: string; to: string; floor: string } {
  const backdrops = [
    { from: '#FCF8F4', to: '#F4EBE3', floor: '#EFE4DA' },
    { from: '#FBF7F8', to: '#F3EAED', floor: '#EDE1E5' },
    { from: '#F8F7F5', to: '#EEEDE9', floor: '#E8E5E0' },
    { from: '#FAF6F1', to: '#F1E8DF', floor: '#EAE0D5' },
    { from: '#F9F6F7', to: '#F0E9EB', floor: '#E9DFE3' },
  ];
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) % backdrops.length;
  return backdrops[Math.abs(hash) % backdrops.length];
}

export const ARTWORK_OPTIONS: { key: string; label: string }[] = [
  { key: 'basic_korean_blouse', label: 'Blouse Korea Basic' },
  { key: 'puff_sleeve_blouse', label: 'Blouse Lengan Puff' },
  { key: 'ribbon_detail_blouse', label: 'Blouse Detail Pita' },
  { key: 'peplum_casual_blouse', label: 'Blouse Peplum' },
  { key: 'ruffle_sleeve_blouse', label: 'Blouse Lengan Ruffle' },
  { key: 'stripe_oversized_shirt', label: 'Kemeja Garis Oversized' },
  { key: 'classic_office_shirt', label: 'Kemeja Kerja Klasik' },
  { key: 'basic_cotton_shirt', label: 'Kemeja Katun Basic' },
  { key: 'korean_casual_shirt', label: 'Kemeja Kasual Korea' },
  { key: 'soft_knit_cardigan', label: 'Cardigan Rajut Lembut' },
  { key: 'cropped_button_cardigan', label: 'Cardigan Cropped' },
  { key: 'daily_knit_cardigan', label: 'Cardigan Harian' },
  { key: 'minimalist_knit_top', label: 'Atasan Rajut Minimalis' },
  { key: 'basic_daily_top', label: 'Atasan Harian Basic' },
  { key: 'square_neck_top', label: 'Atasan Square Neck' },
  { key: 'casual_daily_tunic', label: 'Tunik Harian Kasual' },
  { key: 'long_basic_tunic', label: 'Tunik Panjang Basic' },
  { key: 'korean_style_tunic', label: 'Tunik Gaya Korea' },
  { key: 'minimalist_midi_dress', label: 'Dress Midi Minimalis' },
  { key: 'feminine_casual_dress', label: 'Dress Kasual Feminin' },
  { key: 'floral_pattern_dress', label: 'Dress Motif Floral' },
  { key: 'shirt_dress', label: 'Shirt Dress' },
  { key: 'elegant_pleated_skirt', label: 'Rok Plisket Elegan' },
  { key: 'aline_casual_skirt', label: 'Rok A-Line Kasual' },
  { key: 'basic_midi_skirt', label: 'Rok Midi Basic' },
  { key: 'high_waist_wide_leg_pants', label: 'Celana Wide Leg High Waist' },
  { key: 'casual_straight_pants', label: 'Celana Straight Kasual' },
  { key: 'korean_kulot_pants', label: 'Celana Kulot Korea' },
  { key: 'minimalist_casual_outer', label: 'Outer Kasual Minimalis' },
  { key: 'elegant_womens_blazer', label: 'Blazer Wanita Elegan' },
];

export const GarmentArtwork: React.FC<GarmentArtworkProps> = ({
  artworkKey,
  primaryColor = '#F2C9D6',
  className = '',
  label,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const base = primaryColor;
  const light = adjustHex(base, 24);
  const dark = adjustHex(base, -26);
  const deep = adjustHex(base, -48);
  const seam = adjustHex(base, -38);
  const isVeryDark =
    parseInt(base.slice(1, 3), 16) +
      parseInt(base.slice(3, 5), 16) +
      parseInt(base.slice(5, 7), 16) <
    240;
  const strokeCol = isVeryDark ? adjustHex(base, 36) : seam;
  const buttonCol = isVeryDark ? '#D9CFC8' : '#F8F2EC';
  const backdrop = getBackdrop(artworkKey);

  const renderGarment = () => {
    switch (artworkKey) {
      case 'basic_korean_blouse':
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Sleeves */}
            <path d="M98 84 L48 166 L66 178 L108 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M202 84 L252 166 L234 178 L192 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Cuffs */}
            <path d="M47 165 L66 178 L61 187 L42 174 Z" fill={dark} opacity="0.55" />
            <path d="M253 165 L234 178 L239 187 L258 174 Z" fill={dark} opacity="0.55" />
            {/* Body */}
            <path
              d="M114 70 Q150 96 186 70 L204 84 L196 276 Q150 288 104 276 L96 84 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Neckline shadow */}
            <path d="M118 70 Q150 84 182 70 Q150 100 118 70 Z" fill={deep} opacity="0.32" />
            {/* Peter-pan rounded collar */}
            <path d="M118 70 Q130 96 149 88 Q144 74 118 70 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
            <path d="M182 70 Q170 96 151 88 Q156 74 182 70 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
            {/* Front placket + buttons */}
            <line x1="150" y1="90" x2="150" y2="278" stroke={strokeCol} strokeWidth="0.8" opacity="0.5" />
            {[112, 144, 176, 208, 240].map((y) => (
              <circle key={y} cx="150" cy={y} r="3.2" fill={buttonCol} stroke={strokeCol} strokeWidth="0.7" />
            ))}
            {/* Subtle folds */}
            <path d="M122 140 Q128 205 118 265" stroke={dark} strokeWidth="1.5" fill="none" opacity="0.22" />
            <path d="M178 140 Q172 205 182 265" stroke={dark} strokeWidth="1.5" fill="none" opacity="0.22" />
          </g>
        );

      case 'puff_sleeve_blouse':
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Balloon puff sleeves */}
            <path d="M102 82 Q44 92 42 152 Q52 178 76 172 Q96 164 106 126 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M198 82 Q256 92 258 152 Q248 178 224 172 Q204 164 194 126 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Sleeve gathers */}
            <path d="M62 112 Q68 144 58 168" stroke={dark} strokeWidth="1.4" fill="none" opacity="0.28" />
            <path d="M80 106 Q84 140 72 168" stroke={dark} strokeWidth="1.2" fill="none" opacity="0.24" />
            <path d="M238 112 Q232 144 242 168" stroke={dark} strokeWidth="1.4" fill="none" opacity="0.28" />
            <path d="M220 106 Q216 140 228 168" stroke={dark} strokeWidth="1.2" fill="none" opacity="0.24" />
            {/* Fitted cuffs */}
            <rect x="44" y="164" width="32" height="9" rx="3" transform="rotate(-12 60 168)" fill={dark} opacity="0.45" />
            <rect x="224" y="164" width="32" height="9" rx="3" transform="rotate(12 240 168)" fill={dark} opacity="0.45" />
            {/* Body */}
            <path
              d="M112 72 Q150 112 188 72 L202 84 L192 268 Q150 278 108 268 L98 84 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Sweetheart neckline inside shadow */}
            <path d="M114 72 Q150 104 186 72 Q150 120 114 72 Z" fill={deep} opacity="0.28" />
            {/* Bodice darts & dainty buttons */}
            <path d="M126 116 L124 256" stroke={dark} strokeWidth="1.2" opacity="0.2" />
            <path d="M174 116 L176 256" stroke={dark} strokeWidth="1.2" opacity="0.2" />
            {[126, 152, 178, 204, 230].map((y) => (
              <circle key={y} cx="150" cy={y} r="3" fill={buttonCol} stroke={strokeCol} strokeWidth="0.7" />
            ))}
          </g>
        );

      case 'peplum_casual_blouse':
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Short flutter sleeves */}
            <path d="M100 84 L58 136 L86 154 L110 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M200 84 L242 136 L214 154 L190 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Fitted upper bodice */}
            <path d="M114 72 Q150 102 186 72 L202 86 L186 198 L114 198 L98 86 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            {/* Flared peplum hem */}
            <path
              d="M114 196 L186 196 Q208 242 222 276 Q190 290 166 278 Q150 288 134 278 Q110 290 78 276 Q92 242 114 196 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Waist seam & flare folds */}
            <path d="M113 196 Q150 202 187 196" stroke={strokeCol} strokeWidth="1.2" fill="none" opacity="0.65" />
            <path d="M132 199 L116 278" stroke={dark} strokeWidth="2.4" opacity="0.22" />
            <path d="M150 200 L150 282" stroke={dark} strokeWidth="2.4" opacity="0.22" />
            <path d="M168 199 L184 278" stroke={dark} strokeWidth="2.4" opacity="0.22" />
            {/* Neck shadow */}
            <path d="M118 72 Q150 86 182 72 Q150 110 118 72 Z" fill={deep} opacity="0.28" />
            {/* Buttons */}
            {[118, 144, 170].map((y) => (
              <circle key={y} cx="150" cy={y} r="2.8" fill={buttonCol} stroke={strokeCol} strokeWidth="0.65" />
            ))}
          </g>
        );

      case 'ruffle_sleeve_blouse':
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Layered ruffle sleeves */}
            <path d="M104 82 L54 128 Q64 148 80 144 Q94 156 108 134 Z" fill={dark} opacity="0.35" stroke={strokeCol} strokeWidth="0.9" />
            <path d="M196 82 L246 128 Q236 148 220 144 Q206 156 192 134 Z" fill={dark} opacity="0.35" stroke={strokeCol} strokeWidth="0.9" />
            <path d="M106 80 L48 118 Q62 134 78 130 Q92 142 110 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M194 80 L252 118 Q238 134 222 130 Q208 142 190 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Body */}
            <path
              d="M116 70 Q150 96 184 70 L200 84 L196 270 Q150 282 104 270 L100 84 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Soft V slit */}
            <path d="M118 70 Q150 86 182 70 L150 116 Z" fill={deep} opacity="0.28" />
            <path d="M150 116 L150 140" stroke={strokeCol} strokeWidth="1.1" opacity="0.65" />
            <path d="M126 148 Q130 212 120 264" stroke={dark} strokeWidth="1.6" fill="none" opacity="0.2" />
            <path d="M174 148 Q170 212 180 264" stroke={dark} strokeWidth="1.6" fill="none" opacity="0.2" />
          </g>
        );

      case 'classic_office_shirt':
      case 'basic_cotton_shirt':
      case 'korean_casual_shirt': {
        const isKorean = artworkKey === 'korean_casual_shirt';
        const isOffice = artworkKey === 'classic_office_shirt';
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Long sleeves */}
            <path d={isKorean ? 'M94 82 L42 206 L68 214 L106 130 Z' : 'M96 80 L44 226 L68 232 L106 126 Z'} fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d={isKorean ? 'M206 82 L258 206 L232 214 L194 130 Z' : 'M204 80 L256 226 L232 232 L194 126 Z'} fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Shirt cuffs */}
            <path d={isKorean ? 'M41 205 L69 214 L64 227 L36 218 Z' : 'M43 225 L69 232 L66 244 L40 237 Z'} fill={light} stroke={strokeCol} strokeWidth="0.9" />
            <path d={isKorean ? 'M259 205 L231 214 L236 227 L264 218 Z' : 'M257 225 L231 232 L234 244 L260 237 Z'} fill={light} stroke={strokeCol} strokeWidth="0.9" />
            {/* Body */}
            <path
              d={
                isKorean
                  ? 'M116 68 L184 68 L208 82 L202 276 Q150 288 98 276 L92 82 Z'
                  : 'M118 68 L182 68 L204 80 L194 274 Q150 286 106 274 L96 80 Z'
              }
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Back neckband shadow */}
            <path d="M120 68 L180 68 Q150 88 120 68 Z" fill={deep} opacity="0.34" />
            {/* Crisp collar */}
            <path d="M120 68 L149 92 L134 108 L112 82 Z" fill={light} stroke={strokeCol} strokeWidth="0.95" />
            <path d="M180 68 L151 92 L166 108 L188 82 Z" fill={light} stroke={strokeCol} strokeWidth="0.95" />
            {/* Center button placket */}
            <rect x="145" y="92" width="10" height="186" fill={light} opacity="0.35" />
            <line x1="150" y1="92" x2="150" y2="278" stroke={strokeCol} strokeWidth="0.8" opacity="0.45" />
            {[114, 144, 174, 204, 234, 260].map((y) => (
              <circle key={y} cx="150" cy={y} r={isKorean ? 3.8 : 2.9} fill={buttonCol} stroke={strokeCol} strokeWidth="0.7" />
            ))}
            {/* Pocket for basic / Korean */}
            {!isOffice && (
              <path d="M164 134 H188 V162 L176 168 L164 162 Z" fill={dark} opacity="0.16" stroke={strokeCol} strokeWidth="0.85" />
            )}
            {/* Office vertical princess seams */}
            {isOffice && (
              <>
                <path d="M126 112 Q132 190 124 268" stroke={dark} strokeWidth="1" fill="none" opacity="0.32" />
                <path d="M174 112 Q168 190 176 268" stroke={dark} strokeWidth="1" fill="none" opacity="0.32" />
              </>
            )}
          </g>
        );
      }

      case 'cropped_button_cardigan':
      case 'daily_knit_cardigan': {
        const isCropped = artworkKey === 'cropped_button_cardigan';
        const bottomY = isCropped ? 228 : 284;
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Ribbed knit pattern */}
            <path d={`M96 82 L44 ${isCropped ? 218 : 242} L68 ${isCropped ? 224 : 250} L106 130 Z`} fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d={`M204 82 L256 ${isCropped ? 218 : 242} L232 ${isCropped ? 224 : 250} L194 130 Z`} fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Rib cuffs */}
            <path d={`M43 ${isCropped ? 216 : 240} L69 ${isCropped ? 223 : 248} L65 ${isCropped ? 236 : 262} L39 ${isCropped ? 229 : 254} Z`} fill={dark} opacity="0.48" />
            <path d={`M257 ${isCropped ? 216 : 240} L231 ${isCropped ? 223 : 248} L235 ${isCropped ? 236 : 262} L261 ${isCropped ? 229 : 254} Z`} fill={dark} opacity="0.48" />
            {/* Body */}
            <path
              d={`M114 70 L186 70 L204 82 L198 ${bottomY} L102 ${bottomY} L96 82 Z`}
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Knit texture overlay */}
            <path
              d={`M114 70 L186 70 L204 82 L198 ${bottomY} L102 ${bottomY} L96 82 Z`}
              fill={`url(#knit-${uid})`}
              opacity="0.35"
            />
            {/* Deep V-neck */}
            <path d="M122 70 L178 70 L150 144 Z" fill={backdrop.to} stroke={strokeCol} strokeWidth="1" />
            {/* Ribbed placket */}
            <rect x="142" y="144" width="16" height={bottomY - 144} fill={dark} opacity="0.22" />
            {/* Ribbed bottom hem */}
            <rect x="102" y={bottomY - 18} width="96" height="18" fill={dark} opacity="0.35" />
            {/* Tortoiseshell / pearl buttons */}
            {(isCropped ? [156, 182, 208] : [156, 184, 212, 240, 266]).map((y) => (
              <circle
                key={y}
                cx="150"
                cy={y}
                r="4.2"
                fill={isCropped ? '#6C4A39' : buttonCol}
                stroke={strokeCol}
                strokeWidth="0.7"
              />
            ))}
            {/* Daily cardigan patch pockets */}
            {!isCropped && (
              <>
                <rect x="112" y="218" width="24" height="28" rx="3" fill={dark} opacity="0.16" stroke={strokeCol} strokeWidth="0.8" />
                <rect x="164" y="218" width="24" height="28" rx="3" fill={dark} opacity="0.16" stroke={strokeCol} strokeWidth="0.8" />
              </>
            )}
          </g>
        );
      }

      case 'minimalist_knit_top':
        return (
          <g filter={`url(#sh-${uid})`}>
            <path d="M98 82 L50 218 L72 224 L108 128 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M202 82 L250 218 L228 224 L192 128 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M116 70 Q150 90 184 70 L204 82 L192 268 L108 268 L96 82 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            <path d="M116 70 Q150 90 184 70 L204 82 L192 268 L108 268 L96 82 Z" fill={`url(#knit-${uid})`} opacity="0.45" />
            {/* Rib crew neckband */}
            <path d="M114 70 Q150 96 186 70 Q180 86 150 100 Q120 86 114 70 Z" fill={dark} opacity="0.38" />
            <rect x="108" y="252" width="84" height="16" fill={dark} opacity="0.32" />
          </g>
        );

      case 'basic_daily_top':
        return (
          <g filter={`url(#sh-${uid})`}>
            <path d="M100 84 L54 146 L78 164 L110 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M200 84 L246 146 L222 164 L190 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M114 72 Q150 96 186 72 L202 86 L194 268 L106 268 L98 86 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            <path d="M116 72 Q150 86 184 72 Q150 106 116 72 Z" fill={deep} opacity="0.26" />
            <line x1="108" y1="258" x2="192" y2="258" stroke={strokeCol} strokeWidth="0.9" strokeDasharray="3 2" opacity="0.55" />
            <path d="M124 140 Q130 202 122 256" stroke={dark} strokeWidth="1.5" fill="none" opacity="0.18" />
            <path d="M176 140 Q170 202 178 256" stroke={dark} strokeWidth="1.5" fill="none" opacity="0.18" />
          </g>
        );

      case 'square_neck_top':
        return (
          <g filter={`url(#sh-${uid})`}>
            <path d="M98 84 L58 148 L82 162 L110 122 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M202 84 L242 148 L218 162 L190 122 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M108 72 L120 72 L120 112 L180 112 L180 72 L192 72 L204 86 L190 264 L110 264 L96 86 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            {/* Clean architectural square neckline seam */}
            <path d="M116 72 L116 116 L184 116 L184 72" fill="none" stroke={strokeCol} strokeWidth="1" opacity="0.6" />
            {/* Vertical subtle ribbed seams */}
            <path d="M128 118 L124 260" stroke={dark} strokeWidth="1.2" opacity="0.22" />
            <path d="M172 118 L176 260" stroke={dark} strokeWidth="1.2" opacity="0.22" />
            <rect x="110" y="250" width="80" height="14" fill={dark} opacity="0.25" />
          </g>
        );

      case 'casual_daily_tunic':
      case 'long_basic_tunic':
      case 'korean_style_tunic': {
        const isLong = artworkKey === 'long_basic_tunic';
        const isKoreanT = artworkKey === 'korean_style_tunic';
        const hemY = isLong ? 336 : 318;
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Sleeves */}
            <path d="M98 70 L46 196 L68 204 L106 118 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M202 70 L254 196 L232 204 L194 118 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Long body */}
            <path
              d={`M118 56 Q150 76 182 56 L202 70 L212 ${hemY} Q196 ${hemY + 4} 190 ${hemY - 10} L188 ${hemY + 2} Q150 ${hemY + 12} 112 ${hemY + 2} L110 ${hemY - 10} Q104 ${hemY + 4} 88 ${hemY} L98 70 Z`}
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.1"
            />
            {/* Collar */}
            {isKoreanT ? (
              <>
                <path d="M116 56 Q106 96 146 92 L134 62 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
                <path d="M184 56 Q194 96 154 92 L166 62 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
                {/* Drawstring waist tie */}
                <path d="M100 184 Q150 194 200 184" fill="none" stroke={strokeCol} strokeWidth="1.4" opacity="0.55" />
                <path d="M150 189 Q142 212 138 230 M150 189 Q158 212 162 230" fill="none" stroke={strokeCol} strokeWidth="1.4" opacity="0.7" />
              </>
            ) : (
              <>
                <path d="M120 56 Q150 72 180 56 Q150 86 120 56 Z" fill={deep} opacity="0.28" />
                <line x1="150" y1="74" x2="150" y2={isLong ? 310 : 185} stroke={strokeCol} strokeWidth="0.9" opacity="0.5" />
              </>
            )}
            {/* Side hem slits */}
            <path d={`M102 ${hemY - 38} L98 ${hemY}`} stroke={deep} strokeWidth="1.2" opacity="0.45" />
            <path d={`M198 ${hemY - 38} L202 ${hemY}`} stroke={deep} strokeWidth="1.2" opacity="0.45" />
            {/* Flowing vertical folds */}
            <path d={`M130 140 Q124 235 120 ${hemY - 8}`} stroke={dark} strokeWidth="1.8" fill="none" opacity="0.18" />
            <path d={`M170 140 Q176 235 180 ${hemY - 8}`} stroke={dark} strokeWidth="1.8" fill="none" opacity="0.18" />
          </g>
        );
      }

      case 'minimalist_midi_dress':
      case 'feminine_casual_dress':
      case 'shirt_dress': {
        const isShirtDress = artworkKey === 'shirt_dress';
        const isFem = artworkKey === 'feminine_casual_dress';
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Sleeves */}
            {isFem ? (
              <>
                <path d="M108 66 Q66 78 66 120 Q80 134 102 122 L112 96 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
                <path d="M192 66 Q234 78 234 120 Q220 134 198 122 L188 96 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
              </>
            ) : isShirtDress ? (
              <>
                <path d="M106 66 L64 166 L86 174 L114 114 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
                <path d="M194 66 L236 166 L214 174 L186 114 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
              </>
            ) : (
              <>
                <path d="M110 64 L78 112 L100 122 L116 98 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
                <path d="M190 64 L222 112 L200 122 L184 98 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
              </>
            )}
            {/* Dress full silhouette */}
            <path
              d="M122 52 Q150 74 178 52 L196 68 L184 156 Q216 254 236 346 Q150 364 64 346 Q84 254 116 156 L104 68 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.15"
            />
            {/* Neckline */}
            {isShirtDress ? (
              <>
                <path d="M122 52 L149 78 L134 90 L114 68 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
                <path d="M178 52 L151 78 L166 90 L186 68 Z" fill={light} stroke={strokeCol} strokeWidth="0.9" />
                {[98, 126, 154, 184, 214, 244, 274, 304].map((y) => (
                  <circle key={y} cx="150" cy={y} r="2.8" fill={buttonCol} stroke={strokeCol} strokeWidth="0.7" />
                ))}
              </>
            ) : (
              <path d="M122 52 Q150 68 178 52 Q150 86 122 52 Z" fill={deep} opacity="0.28" />
            )}
            {/* Waist tie / seam */}
            {(isFem || isShirtDress) && (
              <>
                <rect x="115" y="152" width="70" height="8" rx="3" fill={dark} opacity="0.45" />
                <path d="M150 156 Q130 144 126 158 Q132 168 150 158 Q168 144 174 158 Q168 168 150 158 Z" fill={light} stroke={strokeCol} strokeWidth="0.8" />
                <path d="M148 160 L138 208 L146 212 L151 162 Z" fill={light} stroke={strokeCol} strokeWidth="0.75" />
                <path d="M152 160 L162 208 L154 212 L149 162 Z" fill={light} stroke={strokeCol} strokeWidth="0.75" />
              </>
            )}
            {/* Skirt drape lines */}
            <path d="M132 172 L106 346" stroke={dark} strokeWidth="2.4" opacity="0.18" />
            <path d="M150 174 L150 352" stroke={dark} strokeWidth="2" opacity="0.14" />
            <path d="M168 172 L194 346" stroke={dark} strokeWidth="2.4" opacity="0.18" />
          </g>
        );
      }

      case 'aline_casual_skirt':
      case 'basic_midi_skirt': {
        const isALine = artworkKey === 'aline_casual_skirt';
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Skirt body */}
            <path
              d={
                isALine
                  ? 'M102 68 L198 68 L234 328 Q150 344 66 328 Z'
                  : 'M104 68 L196 68 L206 328 Q150 338 94 328 Z'
              }
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.15"
            />
            {/* Waistband */}
            <rect x="102" y="64" width="96" height="22" rx="3" fill={dark} opacity="0.34" stroke={strokeCol} strokeWidth="0.9" />
            {/* Zipper tick / seams */}
            {isALine ? (
              <>
                <path d="M128 86 L100 326" stroke={dark} strokeWidth="2.4" opacity="0.18" />
                <path d="M150 86 L150 334" stroke={strokeCol} strokeWidth="0.9" opacity="0.35" />
                <path d="M172 86 L200 326" stroke={dark} strokeWidth="2.4" opacity="0.18" />
              </>
            ) : (
              <>
                <path d="M130 86 L124 326" stroke={dark} strokeWidth="1.8" opacity="0.18" />
                <path d="M170 86 L176 326" stroke={dark} strokeWidth="1.8" opacity="0.18" />
                {/* Subtle front vent detail */}
                <line x1="150" y1="274" x2="150" y2="332" stroke={deep} strokeWidth="1.6" opacity="0.45" />
              </>
            )}
          </g>
        );
      }

      case 'high_waist_wide_leg_pants':
      case 'casual_straight_pants':
      case 'korean_kulot_pants': {
        const isKulot = artworkKey === 'korean_kulot_pants';
        const isStraight = artworkKey === 'casual_straight_pants';
        const outerFlare = isKulot ? 58 : isStraight ? 86 : 70;
        const rightFlare = 300 - outerFlare;
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Main trousers */}
            <path
              d={`M98 54 L202 54 L${rightFlare} 342 L158 342 L150 162 L142 342 L${outerFlare} 342 Z`}
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.15"
            />
            {/* High waistband */}
            <rect x="98" y="54" width="104" height="22" rx="3" fill={dark} opacity="0.34" stroke={strokeCol} strokeWidth="0.9" />
            {/* Belt loops */}
            {[112, 140, 160, 188].map((x) => (
              <rect key={x} x={x} y="54" width="4" height="20" fill={light} opacity="0.65" />
            ))}
            {/* Front fly & button */}
            <circle cx="150" cy="65" r="3.4" fill={buttonCol} stroke={strokeCol} strokeWidth="0.7" />
            <path d="M150 76 L150 144 Q148 156 140 160" fill="none" stroke={strokeCol} strokeWidth="0.9" opacity="0.55" />
            {/* Side slanted pockets */}
            <path d="M100 84 Q118 106 118 128" fill="none" stroke={strokeCol} strokeWidth="0.9" opacity="0.45" />
            <path d="M200 84 Q182 106 182 128" fill="none" stroke={strokeCol} strokeWidth="0.9" opacity="0.45" />
            {/* Crisp pintuck creases or kulot pleats */}
            {isKulot ? (
              <>
                <path d="M124 76 Q106 206 90 338" stroke={dark} strokeWidth="3.2" fill="none" opacity="0.22" />
                <path d="M176 76 Q194 206 210 338" stroke={dark} strokeWidth="3.2" fill="none" opacity="0.22" />
              </>
            ) : (
              <>
                <line x1="126" y1="78" x2={isStraight ? 116 : 108} y2="338" stroke={dark} strokeWidth="1.5" opacity="0.35" />
                <line x1="174" y1="78" x2={isStraight ? 184 : 192} y2="338" stroke={dark} strokeWidth="1.5" opacity="0.35" />
              </>
            )}
          </g>
        );
      }

      case 'minimalist_casual_outer':
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Sleeves */}
            <path d="M92 64 L40 228 L66 236 L104 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            <path d="M208 64 L260 228 L234 236 L196 120 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1" />
            {/* Inner hollow shadow showing open front */}
            <rect x="130" y="64" width="40" height="270" fill={backdrop.to} />
            {/* Left panel */}
            <path d="M112 56 L142 56 L136 334 L86 326 L92 64 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            {/* Right panel */}
            <path d="M188 56 L158 56 L164 334 L214 326 L208 64 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            {/* Draped lapel folds */}
            <path d="M116 56 L138 164 L132 332" stroke={dark} strokeWidth="3" fill="none" opacity="0.22" />
            <path d="M184 56 L162 164 L168 332" stroke={dark} strokeWidth="3" fill="none" opacity="0.22" />
            {/* Pockets */}
            <line x1="98" y1="226" x2="124" y2="226" stroke={strokeCol} strokeWidth="1.3" opacity="0.5" />
            <line x1="176" y1="226" x2="202" y2="226" stroke={strokeCol} strokeWidth="1.3" opacity="0.5" />
          </g>
        );

      case 'elegant_womens_blazer':
      default:
        return (
          <g filter={`url(#sh-${uid})`}>
            {/* Structured sleeves */}
            <path d="M90 68 L38 232 L68 238 L106 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            <path d="M210 68 L262 232 L232 238 L194 124 Z" fill={`url(#fb-${uid})`} stroke={strokeCol} strokeWidth="1.1" />
            {/* Sleeve buttons */}
            {[212, 222].map((y) => (
              <React.Fragment key={y}>
                <circle cx="52" cy={y} r="2.2" fill="#C9A86A" />
                <circle cx="248" cy={y} r="2.2" fill="#C9A86A" />
              </React.Fragment>
            ))}
            {/* Tailored body */}
            <path
              d="M110 56 L190 56 L210 68 L198 308 Q150 318 102 308 L90 68 Z"
              fill={`url(#fb-${uid})`}
              stroke={strokeCol}
              strokeWidth="1.2"
            />
            {/* Deep neck opening */}
            <path d="M124 56 L176 56 L150 184 Z" fill={backdrop.to} stroke={strokeCol} strokeWidth="0.9" />
            {/* Notched lapels */}
            <path d="M124 56 L104 114 L122 124 L112 140 L150 190 Z" fill={light} stroke={strokeCol} strokeWidth="1" />
            <path d="M176 56 L196 114 L178 124 L188 140 L150 190 Z" fill={light} stroke={strokeCol} strokeWidth="1" />
            {/* Double-breasted gold-tone buttons */}
            {[198, 228].map((y) => (
              <React.Fragment key={y}>
                <circle cx="136" cy={y} r="4.2" fill="#C9A86A" stroke="#8F713D" strokeWidth="0.7" />
                <circle cx="164" cy={y} r="4.2" fill="#C9A86A" stroke="#8F713D" strokeWidth="0.7" />
              </React.Fragment>
            ))}
            {/* Flap pockets */}
            <rect x="108" y="246" width="30" height="8" rx="1.5" fill={dark} opacity="0.28" stroke={strokeCol} strokeWidth="0.8" />
            <rect x="162" y="246" width="30" height="8" rx="1.5" fill={dark} opacity="0.28" stroke={strokeCol} strokeWidth="0.8" />
            {/* Center seam */}
            <line x1="150" y1="190" x2="150" y2="310" stroke={strokeCol} strokeWidth="0.9" opacity="0.45" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 300 400"
      className={`w-full h-full object-cover ${className}`}
      role="img"
      aria-label={label || artworkKey.replace(/_/g, ' ')}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="38%" r="72%">
          <stop offset="0%" stopColor={backdrop.from} />
          <stop offset="70%" stopColor={backdrop.to} />
          <stop offset="100%" stopColor={backdrop.floor} />
        </radialGradient>
        <linearGradient id={`fb-${uid}`} x1="18%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor={light} />
          <stop offset="48%" stopColor={base} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <pattern id={`knit-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <line x1="2" y1="0" x2="2" y2="6" stroke={deep} strokeWidth="0.9" opacity="0.35" />
          <line x1="5" y1="0" x2="5" y2="6" stroke={light} strokeWidth="0.6" opacity="0.4" />
        </pattern>
        <filter id={`sh-${uid}`} x="-12%" y="-8%" width="124%" height="122%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#5C444D" floodOpacity="0.14" />
        </filter>
      </defs>
      <rect width="300" height="400" fill={`url(#bg-${uid})`} />
      {/* Subtle studio light vignette */}
      <ellipse cx="150" cy="348" rx="96" ry="14" fill="#5C444D" opacity="0.06" />
      <g transform="translate(0, 6)">{renderGarment()}</g>
    </svg>
  );
};
