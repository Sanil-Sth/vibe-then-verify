// box = visible area [left, top, right, bottom] inside the 1024x1536 PNG, used to zoom thumbnails.
// color + bold drive the clash check. Edit these if a judgement looks wrong.
const CATEGORIES = ["shoes", "bottoms", "tops", "jackets", "shades"]; // also the layer order, bottom to top
const PREFIX = { shoes: "shoes", bottoms: "bottom", tops: "top", jackets: "jacket", shades: "shades" };

function item(category, slug, color, bold, box) {
  const id = PREFIX[category] + "_" + slug;
  const name = slug.slice(3).replace(/_/g, " ");
  return { id, category, color, bold, box, name: name[0].toUpperCase() + name.slice(1),
    src: `assets/clothes_assets/${category}/${id}.png` };
}

const ITEMS = [
  item("shoes", "01_black_chunky_loafers", "neutral", false, [358,1289,694,1438]),
  item("shoes", "02_grey_chunky_runners", "neutral", false, [363,1276,681,1445]),
  item("shoes", "03_grey_red_black_high_tops", "red", false, [363,1286,681,1445]),
  item("shoes", "04_grey_white_red_high_tops", "neutral", false, [363,1253,681,1445]),
  item("shoes", "05_black_gum_sneakers", "neutral", false, [363,1284,681,1445]),
  item("shoes", "06_cream_red_chunky_sneakers", "neutral", false, [363,1313,681,1445]),
  item("shoes", "07_beige_burgundy_runners", "neutral", false, [363,1326,681,1445]),
  item("bottoms", "01_navy_maroon_track_pants", "red", false, [350,666,676,1389]),
  item("bottoms", "02_star_patch_jeans", "blue", true, [328,703,696,1397]),
  item("bottoms", "03_maroon_wash_cargo", "red", true, [328,703,696,1395]),
  item("bottoms", "04_angel_embroidered_jeans", "blue", true, [337,703,687,1395]),
  item("bottoms", "05_black_piped_track_pants", "neutral", false, [340,703,685,1395]),
  item("tops", "01_cat_print_black_tee", "neutral", true, [286,262,738,761]),
  item("tops", "02_brown_racing_tee", "brown", false, [293,266,713,790]),
  item("tops", "03_brown_knit_polo", "brown", false, [291,263,715,788]),
  item("tops", "04_green_tiger_sweater", "green", true, [286,253,723,789]),
  item("tops", "05_distressed_blue_jersey", "blue", true, [291,262,715,845]),
  item("jackets", "01_green_embroidered_corduroy", "green", true, [283,239,732,813]),
  item("jackets", "02_navy_spiderweb_denim", "neutral", true, [267,223,748,809]),
  item("jackets", "03_black_hooded_bomber", "neutral", false, [244,214,762,795]),
  item("shades", "01_silver_black_wraparound", "neutral", false, [440,140,572,176]),
  item("shades", "02_bronze_orange_shield", "orange", false, [437,129,575,191]),
];
