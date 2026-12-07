// Instadream Icon & Brand Wordmark Library (Authentic Mobile Dark UI)

const IG_ICONS = {
  // Custom cursive-style wordmark for "Instadream" that works 100% offline
  logoWordmark: `
    <svg viewBox="0 0 180 42" class="instadream-wordmark" aria-label="Instadream">
      <text x="90" y="31" text-anchor="middle" class="wordmark-text">Instadream</text>
    </svg>
  `,

  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="4" x2="12" y2="20"/><line x1="4" y1="12" x2="20" y2="12"/></svg>`,

  heartOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20.6l-1.45-1.32C5.4 14.66 2 11.58 2 7.8 2 4.72 4.42 2.3 7.5 2.3c1.74 0 3.41.81 4.5 2.09C13.09 3.11 14.76 2.3 16.5 2.3 19.58 2.3 22 4.72 22 7.8c0 3.78-3.4 6.86-8.55 11.49L12 20.6z"/></svg>`,

  heartFilled: `<svg viewBox="0 0 24 24" fill="#FF3040"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,

  homeFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.2 9.4L12.7 2.5a1.1 1.1 0 0 0-1.4 0L2.8 9.4A1.5 1.5 0 0 0 2.2 10.6V20a1.8 1.8 0 0 0 1.8 1.8h4.8a1 1 0 0 0 1-1v-5.2a2.2 2.2 0 0 1 4.4 0v5.2a1 1 0 0 0 1 1H20a1.8 1.8 0 0 0 1.8-1.8v-9.4a1.5 1.5 0 0 0-.6-1.2z"/></svg>`,

  homeOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.4L12 3l9 7.4V20a1.2 1.2 0 0 1-1.2 1.2h-5.3v-5.7a2.5 2.5 0 0 0-5 0v5.7H4.2A1.2 1.2 0 0 1 3 20v-9.6z"/></svg>`,

  reelsOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><line x1="3" y1="8.5" x2="21" y2="8.5"/><line x1="8.5" y1="3" x2="10.5" y2="8.5"/><line x1="14.5" y1="3" x2="16.5" y2="8.5"/><polygon points="10.2,11.8 15.8,14.8 10.2,17.8" fill="currentColor" stroke="none"/></svg>`,

  reelsFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3h-1.8l1.6 4.2h2.8A4.8 4.8 0 0 0 16.5 3zM12.9 3H9.3l1.6 4.2h3.6L12.9 3zM7.5 3A4.8 4.8 0 0 0 3.2 7.2h5.9L7.5 3zM3 9v7a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5V9H3zm7.2 8.7v-5.6l5.4 2.8-5.4 2.8z"/></svg>`,

  paperPlane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M21.5 3.5L2.8 10.7l7.3 3.1 3.1 7.3L21.5 3.5z"/><line x1="21.5" y1="3.5" x2="10.1" y2="13.8"/></svg>`,

  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="7.2"/><line x1="16.2" y1="16.2" x2="21" y2="21"/></svg>`,

  comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"/></svg>`,

  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><polygon points="20 21 12 15.6 4 21 4 3 20 3 20 21"/></svg>`,

  bookmarkFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="20 21 12 15.6 4 21 4 3 20 3 20 21"/></svg>`,

  moreHorizontal: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>`,

  moreVertical: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/></svg>`,

  twoLinesMenu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="8" y1="15" x2="16" y2="15"/></svg>`,

  hamburger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3.5" y1="6.5" x2="20.5" y2="6.5"/><line x1="3.5" y1="12" x2="20.5" y2="12"/><line x1="3.5" y1="17.5" x2="20.5" y2="17.5"/></svg>`,

  threadsSwirl: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16.6 11.4c-.3-2.9-2.1-4.5-4.8-4.5-2.1 0-3.7 1.1-4.2 2.7"/><path d="M16.5 11.4c.1 3.7-1.9 5.7-4.8 5.7-2.6 0-4.4-1.5-4.4-3.7 0-2 1.6-3.3 4.3-3.3 1.7 0 3.2.5 4.8 1.5"/><path d="M18.9 14.3A7.8 7.8 0 1 1 19.3 9c.4 1.5.5 3.1.2 4.5-.5 2.4-2.1 4.1-4.4 4.1"/></svg>`,

  chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,

  backArrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,

  gridTab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="1"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`,

  repostTab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>`,

  taggedTab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M9.5 5L12 2.5 14.5 5"/><circle cx="12" cy="11.2" r="2.7"/><path d="M7.2 19a5 5 0 0 1 9.6 0"/></svg>`,

  addPerson: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 19.5a6.5 6.5 0 0 1 13 0"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>`,

  verified: `<svg viewBox="0 0 24 24" fill="#0095F6" class="verified-svg"><path d="M12 2l2.35 1.8 2.95-.25.95 2.8 2.6 1.45-.5 2.92L22 13.1l-1.65 2.38.5 2.92-2.6 1.45-.95 2.8-2.95-.25L12 24l-2.35-1.8-2.95.25-.95-2.8-2.6-1.45.5-2.92L2 13.1l1.65-2.38-.5-2.92 2.6-1.45.95-2.8 2.95.25L12 2z" transform="scale(0.92) translate(1,1)"/><polyline points="8.5 12.5 10.9 14.8 15.7 9.6" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  playSolid: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>`,

  playOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><polygon points="6,4 20,12 6,20"/></svg>`,

  carouselBadge: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="7" width="14" height="14" rx="3"/><path d="M9 3h10a2 2 0 0 1 2 2v10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,

  pinBadge: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 3l5 5-2 2-2-1-4 4 1 4-2 2-4.5-4.5L3 20l4.5-4.5L3 11l2-2 4 1 4-4-1-2 2-1z"/></svg>`,

  camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 7.5h3l1.6-2.5h6.8L17 7.5h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13.5" r="3.6"/></svg>`,

  musicNote: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>`,

  galleryInput: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none"/><path d="M21 15l-4.5-4.5L10 17l-2.5-2.5L3 19"/></svg>`,

  stickerInput: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M15 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9l-6 6z"/><path d="M15 21v-4a2 2 0 0 1 2-2h4"/><circle cx="9" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1" fill="currentColor" stroke="none"/><path d="M9.5 14c.8 1 4.2 1 5 0" stroke-linecap="round"/></svg>`,

  linkIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.9 5"/><path d="M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07L13.1 19"/></svg>`,

  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>`,

  wifi: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 18.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-4.2-2.7l1.5 1.5a4.2 4.2 0 0 1 5.4 0l1.5-1.5a6.3 6.3 0 0 0-8.4 0zm-3.2-3.2l1.5 1.5a8.6 8.6 0 0 1 11.8 0l1.5-1.5a10.7 10.7 0 0 0-14.8 0z"/></svg>`,

  signal: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="15" width="3" height="5" rx="0.8"/><rect x="8" y="12" width="3" height="8" rx="0.8"/><rect x="13" y="8" width="3" height="12" rx="0.8"/><rect x="18" y="4" width="3" height="16" rx="0.8"/></svg>`,

  uploadArrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><polyline points="7 9 12 4 17 9"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>`,

  uploadDoneCheck: `<svg viewBox="0 0 24 24" fill="none" class="upload-done-svg"><circle cx="12" cy="12" r="10" fill="#10B981"/><polyline points="7.5 12.5 10.6 15.6 16.8 9.2" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
