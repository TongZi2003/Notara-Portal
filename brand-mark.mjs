// Notara's public Chalk-N product mark (calligraphic chalk stroke + North Star accent).
export const notaraMark = `<svg class="brand-mark" viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" fill="none">
  <defs>
    <filter id="notara-chalk" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="13" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="0.45" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <g filter="url(#notara-chalk)">
    <path d="M 4.4 13.6 C 6.4 8.2, 10.0 5.4, 11.6 6.2 C 13.0 6.9, 10.6 16.5, 8.2 25.0 C 10.0 18.8, 12.6 10.4, 14.3 7.6 C 15.1 6.3, 16.0 6.5, 16.5 8.1 C 17.5 11.8, 18.4 18.6, 19.7 22.8 C 20.5 25.3, 22.4 25.0, 23.8 21.4 C 25.4 17.4, 26.8 11.2, 28.4 7.0" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 15.2 9.4 C 16.3 13.2, 17.4 18.8, 18.7 22.4" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" opacity="0.45"/>
  </g>
  <path d="M 28.2 3.2 L 28.9 5.0 L 30.7 5.7 L 28.9 6.4 L 28.2 8.2 L 27.5 6.4 L 25.7 5.7 L 27.5 5.0 Z" fill="var(--amber, #b56c2a)"/>
</svg>`;

export const notaraFaviconHref = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none'%3E%3Crect width='32' height='32' rx='8' fill='%231a1d20'/%3E%3Cpath d='M 4.4 13.6 C 6.4 8.2, 10.0 5.4, 11.6 6.2 C 13.0 6.9, 10.6 16.5, 8.2 25.0 C 10.0 18.8, 12.6 10.4, 14.3 7.6 C 15.1 6.3, 16.0 6.5, 16.5 8.1 C 17.5 11.8, 18.4 18.6, 19.7 22.8 C 20.5 25.3, 22.4 25.0, 23.8 21.4 C 25.4 17.4, 26.8 11.2, 28.4 7.0' stroke='%23f5f2ea' stroke-width='2.35' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M 15.2 9.4 C 16.3 13.2, 17.4 18.8, 18.7 22.4' stroke='%23f5f2ea' stroke-width='1.05' stroke-linecap='round' opacity='0.45'/%3E%3Cpath d='M 28.2 3.2 L 28.9 5.0 L 30.7 5.7 L 28.9 6.4 L 28.2 8.2 L 27.5 6.4 L 25.7 5.7 L 27.5 5.0 Z' fill='%23df9656'/%3E%3C/svg%3E";
