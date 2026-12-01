import localFont from 'next/font/local';

// The site's two typefaces, served from files in this repository (app/fonts/).
//
// They used to be fetched from Google Fonts on every build (next/font/google).
// On 2026-12-01 Google answered a production build with a font address the
// loader could not read, and the deploy failed on a commit that had built a
// few minutes earlier. Bundling the files means a build needs nothing from
// Google, so it cannot fail that way again.
//
// Same typefaces, same weights: Spectral 300 to 800 in upright and italic,
// Libre Franklin 300 to 600. Each comes in two files per style, as Google
// serves it: "latin" (English and Western European text) and "latin-ext"
// (the extra letters in names such as Łukasz or Şahin). The browser downloads
// a latin-ext file only when a page shows one of those letters. Cyrillic and
// Vietnamese are not bundled; text in those scripts falls back to the system
// font.
//
// The files and their OFL licences come from the Fontsource npm packages
// (@fontsource/spectral and @fontsource-variable/libre-franklin, both 5.3.0),
// which repackage the Google Fonts originals. They are copied in, not
// installed, so this adds no dependency.
//
// app/globals.css joins each family's two halves into the variables the rest
// of the app uses: --font-spectral and --font-libre-franklin.

// The `unicode-range` on each font is the set of characters its files cover,
// copied from the Google Fonts stylesheet. It is written out in full in each
// call below because next/font only accepts literal values, not constants.

// The size-adjusted system fallback is attached to the latin-ext half only. It
// sits last in each stack, so the bundled files are always tried before it.

const spectralLatin = localFont({
  src: [
    { path: './fonts/spectral-latin-300-normal.woff2', weight: '300', style: 'normal' },
    { path: './fonts/spectral-latin-300-italic.woff2', weight: '300', style: 'italic' },
    { path: './fonts/spectral-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/spectral-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/spectral-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/spectral-latin-500-italic.woff2', weight: '500', style: 'italic' },
    { path: './fonts/spectral-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/spectral-latin-600-italic.woff2', weight: '600', style: 'italic' },
    { path: './fonts/spectral-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/spectral-latin-700-italic.woff2', weight: '700', style: 'italic' },
    { path: './fonts/spectral-latin-800-normal.woff2', weight: '800', style: 'normal' },
    { path: './fonts/spectral-latin-800-italic.woff2', weight: '800', style: 'italic' },
  ],
  variable: '--font-spectral-latin',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    },
  ],
});

const spectralLatinExt = localFont({
  src: [
    { path: './fonts/spectral-latin-ext-300-normal.woff2', weight: '300', style: 'normal' },
    { path: './fonts/spectral-latin-ext-300-italic.woff2', weight: '300', style: 'italic' },
    { path: './fonts/spectral-latin-ext-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/spectral-latin-ext-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/spectral-latin-ext-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/spectral-latin-ext-500-italic.woff2', weight: '500', style: 'italic' },
    { path: './fonts/spectral-latin-ext-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/spectral-latin-ext-600-italic.woff2', weight: '600', style: 'italic' },
    { path: './fonts/spectral-latin-ext-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/spectral-latin-ext-700-italic.woff2', weight: '700', style: 'italic' },
    { path: './fonts/spectral-latin-ext-800-normal.woff2', weight: '800', style: 'normal' },
    { path: './fonts/spectral-latin-ext-800-italic.woff2', weight: '800', style: 'italic' },
  ],
  variable: '--font-spectral-latin-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    },
  ],
});

// Libre Franklin is one variable file per subset; `weight` is the range the app
// uses, the same four weights that were requested from Google.

const libreFranklinLatin = localFont({
  src: './fonts/libre-franklin-latin-wght-normal.woff2',
  weight: '300 600',
  style: 'normal',
  variable: '--font-libre-franklin-latin',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    },
  ],
});

const libreFranklinLatinExt = localFont({
  src: './fonts/libre-franklin-latin-ext-wght-normal.woff2',
  weight: '300 600',
  style: 'normal',
  variable: '--font-libre-franklin-latin-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    },
  ],
});

/** Class names for <html>: they define the four CSS variables globals.css reads. */
export const fontVariables = [
  spectralLatin.variable,
  spectralLatinExt.variable,
  libreFranklinLatin.variable,
  libreFranklinLatinExt.variable,
].join(' ');
