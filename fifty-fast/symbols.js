/* Black and white symbols for the start page buttons. Each is drawn on a 32 by 32 grid in the text colour, so they follow the
   light and dark switch. Parts with class "f" are solid, "c" are cut out of a solid part. A new round needs a line here, named after its key in MODES. */
const SYMBOLS = {
  quick: '<path class="f" d="M18 3 7 18h8l-2 11 12-16h-8z"/>',
  cities: '<path class="f" d="M12 4h9v24h-9z"/><path d="M4 28V14h8M21 11h7v17M2 28h28M7.5 18.5v.01M7.5 23v.01M24.5 15.5v.01M24.5 20v.01M24.5 24.5v.01"/><path class="c" d="M16.5 8.5v.01M16.5 13v.01M16.5 17.5v.01M16.5 23v5"/>',
  skylines: '<rect x="3" y="6" width="26" height="20" rx="2.5"/><path class="f" d="M7 26V17h4v-4h4v13zM17 26V10h4v5h4v11z"/>',
  sights: '<rect x="3" y="6" width="26" height="20" rx="2.5"/><path class="f" d="m4 25 7.5-10 5 6 4-4.5L28 25z"/><circle class="f" cx="21.5" cy="11.5" r="1.8"/>',
  airports: '<path class="f" d="M16 2.5c1.5 0 2.3 1.7 2.3 3.5v6L29 18.5v3l-10.7-3.2v6L21.5 27v2.2L16 27.7l-5.5 1.5V27l3.2-2.7v-6L3 21.5v-3L13.7 12V6c0-1.8.8-3.5 2.3-3.5z"/>',
  duels: '<rect x="3" y="7" width="11.5" height="18" rx="2.5"/><rect class="f" x="17.5" y="7" width="11.5" height="18" rx="2.5"/><path d="m6 16 2 2.5 3.5-5"/>',
  find: '<path d="m3 8 8-3 10 3 8-3v19l-8 3-10-3-8 3zM11 5v19M21 8v19"/><path class="f" d="m11 5 10 3v19l-10-3z"/>',
  mystery: '<circle cx="13.5" cy="13.5" r="9.5"/><path d="M10.5 11.5a3 3 0 1 1 4.3 2.7c-.9.5-1.3 1-1.3 1.8M13.5 19v.01"/><path d="m21 21 7.5 7.5" stroke-width="4"/>',
  shapes: '<path class="f" d="M10.8 2.8L16.6 3.1L16.4 7.8L18 8.8L22.1 10.1L22.4 9.5L23.7 10.2L25.9 9.5L28.3 10.5L28.4 14.2L29.5 16.6L28.9 19.9L26.5 21.1L22.4 24.2L21.3 26.2L21.8 28.8L21.3 29.2L17.6 27.8L16.7 24.9L12.9 19.4L11 19.1L8.8 21.1L6.4 19.3L5.8 16.9L2.6 13.5L9.8 13.8L10.7 2.8z"/>',
  drives: '<path class="f" d="M3.5 23v-6l3-2 2.8-6.3A3 3 0 0 1 12 7h8a3 3 0 0 1 2.7 1.7L25.5 15l3 2v6z"/><path class="f" d="M6 23h3.5v3.5H6zM22.5 23H26v3.5h-3.5z"/><path class="c" d="M10.5 14 12.3 10h7.4l1.8 4zM8 18.7v.01M24 18.7v.01"/>',
  roads: '<path d="M6 5c3.5 1.6 7 1.3 10-1 3 2.3 6.5 2.6 10 1 4.5 9.5 2 18-10 24C4 23 1.5 14.5 6 5z"/><path class="f" d="M6 5c3.5 1.6 7 1.3 10-1 3 2.3 6.5 2.6 10 1l1.7 6H4.3z"/>',
  ranks: '<path class="f" d="M3.5 5h25v5h-25zM3.5 13.5h17v5h-17zM3.5 22h9v5h-9z"/>',
  caps: '<circle cx="16" cy="16" r="13"/><path class="f" d="m16 7.5 2.5 5.4 5.9.7-4.4 4 1.2 5.8-5.2-2.9-5.2 2.9L12 17.6l-4.4-4 5.9-.7z"/>',
  flags: '<path d="M6 3v26"/><path class="f" d="M6 5c4-2 7-1.5 10 0s6 2 11 0v13c-5 2-8 1.5-11 0s-6-2-10 0z"/>',
  schools: '<path class="f" d="M16 15c4 0 8 4.8 8 8.7 0 3-2.3 4.3-4.5 3.8-2.3-.6-4.7-.6-7 0C10.3 28 8 26.7 8 23.7 8 19.8 12 15 16 15z"/><ellipse class="f" cx="11.7" cy="7.5" rx="2" ry="3"/><ellipse class="f" cx="20.3" cy="7.5" rx="2" ry="3"/><ellipse class="f" cx="5.5" cy="14.5" rx="1.7" ry="2.6"/><ellipse class="f" cx="26.5" cy="14.5" rx="1.7" ry="2.6"/>',
  teams: '<circle cx="16" cy="16" r="13"/><path d="M3 16h26M16 3v26M7 6.6c5 5.2 5 13.6 0 18.8M25 6.6c-5 5.2-5 13.6 0 18.8"/>',
  trivia: '<path d="M11.5 22c0-3-4.5-5-4.5-10.5a9 9 0 0 1 18 0C25 17 20.5 19 20.5 22z"/><path class="f" d="M11.5 22h9v3.5l-2 3h-5l-2-3z"/><path d="M12.5 11.5A3.5 3.5 0 0 1 16 8"/>',
  list: '<path class="f" d="M3.5 5h5v5h-5zM3.5 13.5h5v5h-5zM3.5 22h5v5h-5z"/><path d="M14 7.5h15M14 16h15M14 24.5h9"/>',
  all: '<rect class="f" x="3" y="3" width="26" height="26" rx="6"/><text x="16" y="22">50</text>',
  missed: '<path d="M6.5 9.5A12 12 0 1 1 4 17"/><path class="f" d="M5 3.5v8.5h8.5z"/>',
  learn: '<path d="M16 8c-3-2.5-7-3-13-3v19c6 0 10 .5 13 3 3-2.5 7-3 13-3V5c-6 0-10 .5-13 3z"/><path class="f" d="M16 8c3-2.5 7-3 13-3v19c-6 0-10 .5-13 3z"/>',
  places: '<path class="f" d="M16 29.5C10 22 6 17.5 6 12.5a10 10 0 0 1 20 0c0 5-4 9.5-10 17z"/><circle class="hole" cx="16" cy="12.5" r="3.7"/>',
  stats: '<path class="f" d="M4 18h5.5v10H4zM13.25 11h5.5v17h-5.5zM22.5 4H28v24h-5.5z"/>'
};
const symbol = key => SYMBOLS[key] ? `<svg class="sym" viewBox="0 0 32 32" aria-hidden="true">${SYMBOLS[key]}</svg>` : '';
