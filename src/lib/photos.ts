export type Category = "wedding" | "portrait" | "commercial" | "event";

// Order and column spans follow the rows of the portfolio (each row adds up to 12).
// [file, width, height, span, place in row, category]. Texts: portfolio.photos in src/i18n, same order.
export const PHOTOS = (
  [
    ["hero/hero-portrait", 1920, 1282, 8, 0, "wedding"],
    ["services/service-mariage", 800, 1200, 4, 1, "wedding"],
    ["portfolio/gallery-01", 800, 533, 5, 0, "wedding"],
    ["portfolio/gallery-02", 800, 1200, 3, 1, "wedding"],
    ["portfolio/gallery-09", 800, 534, 4, 2, "wedding"],
    ["portfolio/gallery-03", 1200, 831, 7, 0, "portrait"],
    ["services/service-portrait", 800, 1000, 5, 1, "portrait"],
    ["portfolio/gallery-07", 800, 1035, 4, 0, "wedding"],
    ["hero/hero-main", 1920, 1280, 8, 1, "wedding"],
    ["portfolio/gallery-04", 800, 1200, 4, 0, "wedding"],
    ["portfolio/gallery-05", 800, 1198, 3, 1, "commercial"],
    ["portfolio/gallery-06", 1200, 800, 5, 2, "event"],
    ["hero/hero-event", 1920, 1280, 12, 0, "event"],
  ] as [string, number, number, number, number, Category][]
).map(([file, width, height, span, place, category]) => ({ src: `/images/${file}.jpg`, width, height, span, place, category }));
