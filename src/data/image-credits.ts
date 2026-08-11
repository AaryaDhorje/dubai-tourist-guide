/**
 * Attribution for the photographs in public/images.
 *
 * The desert shot is CC BY-SA 2.0, which *requires* credit and a link to the
 * licence — this is not optional politeness. The skyline is CC0 and needs no
 * attribution, but crediting the photographer costs nothing.
 *
 * Both were sourced from Wikimedia Commons, downscaled and converted to WebP.
 * If you swap an image, update this list in the same commit.
 */
export type ImageCredit = {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** True when the licence obliges us to display credit. */
  attributionRequired: boolean;
};

export const IMAGE_CREDITS: ImageCredit[] = [
  {
    file: "dubai-skyline-sunset.webp",
    title: "Dubai UAE Landscape",
    author: "Rupak Chatterjee",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dubai_UAE_Landscape.jpg",
    attributionRequired: false,
  },
  {
    file: "dubai-desert-dunes.webp",
    title: "Sunset over the sand dunes in Dubai's desert",
    author: "traveljunction",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Sunset_over_the_sand_dunes_in_Dubai%27s_desert_(16407012747).jpg",
    attributionRequired: true,
  },
];
