/* The stills on the Photos page, in gallery order: a 3 x 3 grid, left to right, row by row
   (the first two rows are the ones that fly in from the orbit). Every photo is cropped to the same 4:5 frame.
   place = small caption on hover, '' for none. pos = where to hold the crop (CSS object-position), optional.
   Add a photo: drop it in assets/v5/photos/ and add a line here. Keep it to a multiple of 3 so the grid stays even.
   Order set by Myles 2026-12-07: wide Half Dome out, the NorCal house in its place, the skate photo raised. */
const PHOTOS = [
  { src: 'assets/v5/photos/tre-cime.jpg', place: 'Tre Cime, Dolomites' },
  { src: 'assets/v5/photos/new-york-st-patricks.jpg', place: 'New York' },
  { src: 'assets/v5/photos/yosemite-half-dome-tall.jpg', place: 'Half Dome, Yosemite' },
  { src: 'assets/v5/photo-1.jpg', place: '' },
  { src: 'assets/v5/photo-6.jpg', place: '' },
  { src: 'assets/v5/photo-2.jpg', place: '' },
  { src: 'assets/v5/photo-5.jpg', place: '' },
  { src: 'assets/v5/photo-3.jpg', place: 'NorCal', pos: '58% 50%' },
  { src: 'assets/v5/photo-4.jpg', place: '' },
];
