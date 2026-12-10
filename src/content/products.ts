import airBafflePlate from "@/assets/images/products/air-baffle-plate.webp";
import airDamper from "@/assets/images/products/air-damper.webp";
import airTightSteelDoors from "@/assets/images/products/air-tight-steel-doors.webp";
import airWasher from "@/assets/images/products/air-washer.webp";
import aura5 from "@/assets/images/products/aura-5.webp";
import automationPanel from "@/assets/images/products/automation-panel.webp";
import axialFan from "@/assets/images/products/axial-fan.webp";
import btfFan from "@/assets/images/products/btf-fan.webp";
import carbonHybridFibreFan from "@/assets/images/products/carbon-hybrid-fibre-fan.webp";
import dustCollectionSystem from "@/assets/images/products/dust-collection-system.webp";
import electricalInstruments from "@/assets/images/products/electrical-instruments.webp";
import electricalPanel from "@/assets/images/products/electrical-panel.webp";
import fibreCompactor from "@/assets/images/products/fibre-compactor.webp";
import fibreSeparatorCondenser from "@/assets/images/products/fibre-separator-condenser.webp";
import floorSuctionGrill from "@/assets/images/products/floor-suction-grill.webp";
import highCapacityTransportFan from "@/assets/images/products/high-capacity-transport-fan.webp";
import hmi from "@/assets/images/products/hmi.webp";
import housingTypePackageAc from "@/assets/images/products/housing-type-package-ac.webp";
import housingTypePackageFilter from "@/assets/images/products/housing-type-package-filter.webp";
import humidityControl from "@/assets/images/products/humidity-control.webp";
import hydraulicBalePress from "@/assets/images/products/hydraulic-bale-press.webp";
import materialTransportFan from "@/assets/images/products/material-transport-fan.webp";
import preFilterTopSuction from "@/assets/images/products/pre-filter-top-suction.webp";
import radialFanComber from "@/assets/images/products/radial-fan-comber.webp";
import radialFanDownDirection from "@/assets/images/products/radial-fan-down-direction.webp";
import radialFan from "@/assets/images/products/radial-fan.webp";
import rotaryAirFilter from "@/assets/images/products/rotary-air-filter.webp";
import rotaryWaterFilter from "@/assets/images/products/rotary-water-filter.webp";
import spinningDuct from "@/assets/images/products/spinning-duct.webp";
import waterSupplyPump from "@/assets/images/products/water-supply-pump.webp";
import weavingDiffuser from "@/assets/images/products/weaving-diffuser.webp";

import { getIndustry } from "./industries";
import type { IndustrySlug, Product, ProductFamily, ProductFamilySlug, Spec } from "./types";

export const products = [
  {
    slug: "axial-fan",
    name: "Axial Fan",
    summary: "Higher efficiency at lower power consumption, with a corrosion-free build.",
    description:
      "The Al-Anayat axial fan delivers higher efficiency with lower power consumption, combining aerodynamic aluminium blades with a corrosion-free design.",
    highlights: [
      "Higher efficiency, lower power consumption",
      "Aerodynamic aluminium blades",
      "Corrosion-free design",
    ],
    specs: [
      { label: "Blades", value: "Aerodynamic aluminium" },
      { label: "Construction", value: "Corrosion-free" },
    ],
    family: "fans",
    industries: ["air-humidification"],
    image: axialFan,
    imageAlt: "Al-Anayat industrial axial fan with blue aluminium blades behind a white wire guard",
    imageTreatment: "cutout",
    maxDisplayWidth: 900,
  },
  {
    slug: "carbon-hybrid-fibre-fan",
    name: "Carbon Hybrid Fibre Fan",
    summary: "Lower power consumption and higher performance across a wide operating range.",
    description:
      "The versatile Al-Anayat Carbon Hybrid Fibre Fan combines lower power consumption with higher performance over a wide operating range, holding consistently high energy efficiency even as operating conditions and pressure change. Improved aerodynamics, high-quality materials and modern production methods also bring lower noise levels.",
    highlights: [
      "Consistently high efficiency under changing pressure",
      "Wider operating range with improved aerodynamics",
      "Lower noise levels",
    ],
    specs: [{ label: "Impeller", value: "Carbon hybrid fibre" }],
    family: "fans",
    industries: ["air-humidification"],
    image: carbonHybridFibreFan,
    imageAlt: "Black nine-blade Carbon Hybrid Fibre Fan impeller with the Al-Anayat hub badge",
    imageTreatment: "cutout",
    maxDisplayWidth: 200,
  },
  {
    slug: "housing-type-package-ac",
    name: "Housing Type Package A/C",
    summary: "A prefabricated AC unit in puff panel and steel profile — no civil work required.",
    description:
      "A prefabricated air-conditioning unit built in puff panel and steel profile for applications that need conditioned air without civil work or its cost. Air-washer components are chromium-protected against corrosion.",
    highlights: [
      "Prefabricated — no civil work or cost",
      "Puff panel and steel profile housing",
      "Chromium protection against corrosion",
    ],
    specs: [
      { label: "Housing", value: "Puff panel, steel profile" },
      { label: "Civil work", value: "Not required" },
    ],
    family: "air-handling",
    industries: ["air-humidification", "spinning"],
    image: housingTypePackageAc,
    imageAlt: "White prefabricated housing-type package air-conditioning unit with blue trim",
    imageTreatment: "cutout",
    maxDisplayWidth: 620,
  },
  {
    slug: "air-washer",
    name: "Air Washer (Prefabricated)",
    summary: "Custom-designed air handling units for comfort and process cooling.",
    description:
      "Custom-designed Air Handling Units (AHUs) in varied capacities and configurations, for comfort cooling in commercial spaces and process cooling in industry — power plants, packaging units, hospital clean rooms, pharmaceutical and processed-food applications. Designed and fabricated for trouble-free operation for years to come.",
    highlights: [
      "Comfort and process cooling",
      "Varied capacities and configurations",
      "Built for years of trouble-free operation",
    ],
    specs: [
      {
        label: "Configurations",
        value: "Ceiling, vertical floor, horizontal floor, double-deck",
      },
    ],
    family: "air-handling",
    industries: ["air-humidification", "weaving", "spinning"],
    image: airWasher,
    imageAlt: "Prefabricated air washer with blue steel frame, spray chamber and circulation pumps",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "radial-fan",
    name: "Radial Fan",
    summary: "High-pressure airflow with a power specification matched to every requirement.",
    description:
      "Centrifugal radial fans that deliver high-pressure airflow, with the motor and power specification matched to each operating requirement.",
    highlights: ["High-pressure airflow", "Power specification matched to each duty"],
    specs: [],
    family: "fans",
    industries: ["waste-collection", "spinning"],
    image: radialFan,
    imageAlt: "White centrifugal radial fan with blue motor and red inlet guard",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "radial-fan-down-direction",
    name: "Radial Fan (Down Direction)",
    summary: "Down-discharge radial fan delivering high-pressure airflow.",
    description:
      "The down-discharge configuration of the Al-Anayat radial fan, delivering high-pressure airflow with a power specification matched to each requirement.",
    highlights: ["Down-discharge configuration", "High-pressure airflow"],
    specs: [],
    family: "fans",
    industries: ["waste-collection"],
    image: radialFanDownDirection,
    imageAlt: "White down-discharge radial fan with blue motor on a steel base",
    imageTreatment: "cutout",
    maxDisplayWidth: 600,
  },
  {
    slug: "radial-fan-comber",
    name: "Radial Fan (Comber Fan)",
    summary: "High-pressure airflow at the comber line, with a special impeller design.",
    description:
      "Enables high-pressure airflow at the comber line, with intake on one side and a special high-efficiency impeller design.",
    highlights: [
      "Built for the comber line",
      "Single-side intake",
      "Special high-efficiency impeller",
    ],
    specs: [{ label: "Intake", value: "Single side" }],
    family: "fans",
    industries: ["spinning", "ginning"],
    image: radialFanComber,
    imageAlt: "Tall white belt-driven radial comber fan on a steel stand",
    imageTreatment: "cutout",
    maxDisplayWidth: 620,
  },
  {
    slug: "fibre-compactor",
    name: "Fibre Compactor (Big)",
    summary: "Separates and cleans dust and waste at 80–150 kg/h.",
    description:
      "Separates and cleans dust and fibre waste for compact collection, with a waste capacity of 80–150 kg/h.",
    highlights: ["Separates and cleans dust and waste", "80–150 kg/h waste capacity"],
    specs: [{ label: "Waste capacity", value: "80–150 kg/h" }],
    family: "filtration",
    industries: ["waste-collection", "spinning", "ginning"],
    image: fibreCompactor,
    imageAlt: "Cylindrical white and blue fibre compactor with drive motor on top",
    imageTreatment: "cutout",
    maxDisplayWidth: 700,
  },
  {
    slug: "pre-filter-top-suction",
    name: "Pre-Filter (Top Suction)",
    summary: "Coarse waste filtration in sizes from Ø1300 to Ø2500.",
    description:
      "Filters coarse waste material ahead of fine filtration, available in multiple sizes including Ø1300, Ø2000 and Ø2500.",
    highlights: ["Coarse waste filtration", "Multiple drum sizes"],
    specs: [{ label: "Sizes", value: "Ø1300, Ø2000, Ø2500" }],
    family: "filtration",
    industries: ["waste-collection"],
    image: preFilterTopSuction,
    imageAlt: "Blue square pre-filter housing with rotating filter drum and belt drive",
    imageTreatment: "cutout",
    maxDisplayWidth: 320,
  },
  {
    slug: "housing-type-package-filter",
    name: "Housing Type Package Filter",
    summary: "A prefabricated galvanized filter unit that separates waste — no civil work.",
    description:
      "Separates waste in textile plants. A prefabricated filter unit in galvanized sheet metal for applications without civil work and its costs.",
    highlights: ["Prefabricated — no civil work or cost", "Galvanized sheet-metal construction"],
    specs: [
      { label: "Construction", value: "Galvanized sheet metal" },
      { label: "Civil work", value: "Not required" },
    ],
    family: "filtration",
    industries: ["waste-collection", "spinning", "ginning"],
    image: housingTypePackageFilter,
    imageAlt: "Cutaway of a prefabricated housing-type package filter unit with blue access panel",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "electrical-panel",
    name: "Electrical Panel",
    summary: "Powder-coated 2 mm panels with 180° doors and an RAL 7035 finish.",
    description:
      "Robust electrical panels with doors that open to 180°, an RAL 7035 finish with airing filter, electrostatic powder-paint coating and 2 mm sheet thickness.",
    highlights: ["Doors open to 180°", "Electrostatic powder-paint coating", "2 mm sheet steel"],
    specs: [
      { label: "Sheet", value: "2 mm" },
      { label: "Finish", value: "RAL 7035 powder coat" },
      { label: "Door swing", value: "180°" },
    ],
    family: "controls",
    industries: ["weaving", "spinning", "ginning"],
    image: electricalPanel,
    imageAlt: "Row of beige electrical control panels with indicator lights and digital display",
    imageTreatment: "cutout",
    maxDisplayWidth: 380,
  },
  {
    slug: "air-damper",
    name: "Air Damper",
    summary: "Low-leakage dampers that set a new standard for industrial air control.",
    description:
      "The Al-Anayat low-leakage damper represents a new standard for industrial air-control dampers.",
    highlights: ["Low leakage", "Industrial air-volume control"],
    specs: [],
    family: "air-handling",
    industries: ["weaving", "spinning", "ginning"],
    image: airDamper,
    imageAlt: "Tall grey multi-blade industrial air damper",
    imageTreatment: "cutout",
    maxDisplayWidth: 420,
  },
  {
    slug: "rotary-air-filter",
    name: "Rotary Air Filter",
    summary: "A perforated rotating drum with ample free area and a choice of filter media.",
    description:
      "Rotary air filters use a perforated rotating drum with ample free area, fitted with a variety of filter media to suit the type of dust and waste.",
    highlights: ["Perforated rotating drum", "Filter media matched to the waste"],
    specs: [],
    family: "filtration",
    industries: ["weaving", "spinning", "ginning"],
    image: rotaryAirFilter,
    imageAlt: "Rotary air filter drum in a white frame with blue A-frame drive",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "weaving-diffuser",
    name: "Diffuser for Weaving Units",
    summary: "Aluminium-framed diffusers, adjustable for air volume and direction.",
    description:
      "An aluminium outer frame with galvanized sheet-metal diffusers, adjustable from two points for both air volume and direction.",
    highlights: ["Aluminium outer frame", "Two-point volume and direction adjustment"],
    specs: [
      { label: "Frame", value: "Aluminium" },
      { label: "Diffusers", value: "Galvanized sheet metal" },
    ],
    family: "air-handling",
    industries: ["weaving", "spinning"],
    image: weavingDiffuser,
    imageAlt: "Long aluminium linear air diffuser for weaving halls",
    imageTreatment: "cutout",
    maxDisplayWidth: 360,
  },
  {
    slug: "dust-collection-system",
    name: "Dust Collection System",
    summary: "Conveys dust waste with a steel impeller, wide capacity range and high efficiency.",
    description:
      "Suitable for conveying dust waste in the textile industry, with a steel impeller, a wide capacity range and high efficiency.",
    highlights: ["Steel impeller", "Wide capacity range", "High efficiency"],
    specs: [{ label: "Impeller", value: "Steel" }],
    family: "filtration",
    industries: ["spinning", "ginning"],
    image: dustCollectionSystem,
    imageAlt: "White dust collection fan connected to a bank of filter bags",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "hydraulic-bale-press",
    name: "Hydraulic Bale Press",
    summary: "Bales cotton, wool and fibre waste for clean, compact collection.",
    description:
      "Designed for baling cotton, wool and fibre-type materials as part of textile waste collection.",
    highlights: ["Bales cotton, wool and fibre", "Hydraulic operation"],
    specs: [],
    family: "filtration",
    industries: ["spinning"],
    image: hydraulicBalePress,
    imageAlt: "Tall blue vertical hydraulic bale press",
    imageTreatment: "cutout",
    maxDisplayWidth: 340,
  },
  {
    slug: "automation-panel",
    name: "Automation Panel",
    summary: "A high-performance HVAC field controller with an inbuilt display.",
    description:
      "A high-performance field controller designed specifically for HVAC systems, with an inbuilt display for local operation.",
    highlights: ["Purpose-built for HVAC", "Inbuilt display for local operation"],
    specs: [],
    family: "controls",
    industries: ["weaving", "spinning", "ginning"],
    image: automationPanel,
    imageAlt: "Open automation control panels showing PLC and switchgear",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "fibre-separator-condenser",
    name: "Fibre Separator (Condenser)",
    summary: "Transports cotton and synthetic fibre in tuft form with high efficiency.",
    description: "Transports cotton and synthetic fibres in tuft form with high efficiency.",
    highlights: ["Cotton and synthetic fibre", "High-efficiency tuft transport"],
    specs: [],
    family: "filtration",
    industries: ["waste-collection", "spinning", "ginning"],
    image: fibreSeparatorCondenser,
    imageAlt: "Grey fibre separator condenser housing with inspection window",
    imageTreatment: "cutout",
    maxDisplayWidth: 560,
  },
  {
    slug: "electrical-instruments",
    name: "Electrical Instruments",
    summary: "High-precision measurement of pressure, temperature and humidity.",
    description:
      "Al-Anayat electronic instruments measure pressure, differential pressure, temperature and humidity with high precision.",
    highlights: ["Pressure and differential pressure", "Temperature and humidity"],
    specs: [],
    family: "controls",
    industries: ["weaving", "spinning", "ginning"],
    image: electricalInstruments,
    imageAlt: "Three yellow pressure and humidity transmitters",
    imageTreatment: "cutout",
    maxDisplayWidth: 400,
  },
  {
    slug: "btf-fan",
    name: "BTF Fan",
    summary: "Specialised fans for machinery that needs different pressure and airflow.",
    description:
      "Specialised fans for machinery that requires different pressure and airflow capacities.",
    highlights: ["Machine-specific pressure and airflow"],
    specs: [],
    family: "fans",
    industries: ["spinning", "ginning"],
    image: btfFan,
    imageAlt: "White box-type BTF fan with motor mounted on top",
    imageTreatment: "cutout",
    maxDisplayWidth: 460,
  },
  {
    slug: "rotary-water-filter",
    name: "Rotary Water Filter",
    summary: "A 304 stainless-steel filter that keeps air-washer water clean.",
    description:
      "A 304 stainless-steel water filter system — part of the air washer — that cleans the washer-tank water and reduces water pollution.",
    highlights: ["304 stainless steel", "Cleaner washer-tank water", "Reduced water pollution"],
    specs: [{ label: "Material", value: "304 stainless steel" }],
    family: "filtration",
    industries: ["weaving", "spinning"],
    image: rotaryWaterFilter,
    imageAlt: "Stainless-steel rotary water filter drum with blue drive housing",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "air-baffle-plate",
    name: "Air Baffle Plate",
    summary: "Supplies and circulates air evenly with the highest flow efficiency.",
    description: "Designed to supply and circulate air evenly with the highest flow efficiency.",
    highlights: ["Even air distribution", "High flow efficiency"],
    specs: [],
    family: "air-handling",
    industries: ["weaving", "spinning"],
    image: airBafflePlate,
    imageAlt: "Long grey sheet-metal air baffle plate",
    imageTreatment: "cutout",
    maxDisplayWidth: 900,
  },
  {
    slug: "high-capacity-transport-fan",
    name: "High Capacity Material Transport Fan",
    summary: "High-pressure airflow at the Pneumafil line, with single-side intake.",
    description:
      "Enables high-pressure airflow at the Pneumafil line, available with intake on one side.",
    highlights: ["Built for the Pneumafil line", "Single-side intake"],
    specs: [{ label: "Intake", value: "Single side" }],
    family: "fans",
    industries: ["waste-collection"],
    image: highCapacityTransportFan,
    imageAlt: "White belt-driven high-capacity material transport fan on a steel base",
    imageTreatment: "cutout",
    maxDisplayWidth: 600,
  },
  {
    slug: "material-transport-fan",
    name: "Material Transport Fan",
    summary: "Conveys dust, fibre and waste, with steel or aluminium impellers.",
    description:
      "Suitable for conveying dust, fibres and waste in the textile, plastic and paper industries, with steel or aluminium impeller options for high efficiency.",
    highlights: ["Textile, plastic and paper industries", "Steel or aluminium impellers"],
    specs: [{ label: "Impeller", value: "Steel or aluminium" }],
    family: "fans",
    industries: ["spinning", "ginning"],
    image: materialTransportFan,
    imageAlt: "White material transport fan with top-mounted motor",
    imageTreatment: "cutout",
    maxDisplayWidth: 800,
  },
  {
    slug: "air-tight-steel-doors",
    name: "Air-Tight Steel Doors",
    summary: "Double-walled, insulated 1.5 mm steel doors with a powder-coat finish.",
    description:
      "Standard doors in 1.5 mm double-walled steel sheet, with heat insulation and electrostatic powder-paint coating.",
    highlights: ["1.5 mm double-walled steel", "Heat insulation", "Powder-coated finish"],
    specs: [
      { label: "Sheet", value: "1.5 mm double-walled" },
      { label: "Finish", value: "Electrostatic powder coat" },
    ],
    family: "air-handling",
    industries: ["weaving", "spinning", "ginning"],
    image: airTightSteelDoors,
    imageAlt: "Pair of white air-tight steel doors with blue frames and Al-Anayat branding",
    imageTreatment: "cutout",
    maxDisplayWidth: 900,
  },
  {
    slug: "aura-5",
    name: "AURA 5.0",
    summary: "Online plant connectivity with automatic air-change control and live data.",
    description:
      "AURA 5.0 brings online connection, automatic air-change control, live graphics and data comparisons to Al-Anayat air systems.",
    highlights: [
      "Online connection",
      "Automatic air-change control",
      "Graphics and data comparisons",
    ],
    specs: [],
    family: "controls",
    industries: ["air-humidification", "weaving", "spinning"],
    image: aura5,
    imageAlt: "AURA 5.0 control processor rendered as a glossy blue chip with the Al-Anayat mark",
    imageTreatment: "boxed",
    maxDisplayWidth: 800,
  },
  {
    slug: "water-supply-pump",
    name: "Water Supply Pump",
    summary: "Outstanding products, premium support and maximum reliability.",
    description: "Water supply pumps backed by premium support and built for maximum reliability.",
    highlights: ["Premium support", "Maximum reliability"],
    specs: [],
    family: "air-handling",
    industries: ["air-humidification"],
    image: waterSupplyPump,
    imageAlt: "Blue and stainless-steel centrifugal water supply pump on a base frame",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "hmi",
    name: "HMI",
    summary: "A touchscreen plant overview for local HVAC operation.",
    description:
      "A high-performance HMI designed for HVAC systems, giving operators a live plant overview and local control.",
    highlights: ["Live plant overview", "Local operation"],
    specs: [],
    family: "controls",
    industries: ["air-humidification", "weaving", "spinning"],
    image: hmi,
    imageAlt: "HMI touchscreen displaying an Al-Anayat plant overview with fans and air washers",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "humidity-control",
    name: "Humidity Control",
    summary: "Temperature and RH sensors with differential pressure switches.",
    description:
      "Field instruments for precise climate control, including temperature and relative-humidity sensors and differential pressure switches.",
    highlights: ["Temperature and RH sensors", "Differential pressure switches"],
    specs: [],
    family: "controls",
    industries: ["air-humidification", "weaving", "spinning"],
    image: humidityControl,
    imageAlt: "Wall-mounted temperature and humidity sensor with digital display",
    imageTreatment: "cutout",
    maxDisplayWidth: 440,
  },
  {
    slug: "spinning-duct",
    name: "Spinning Duct (FRP)",
    summary: "FRP ducting in high-grade epoxy resin and fibreglass.",
    description:
      "Ducting made from FRP (fibreglass-reinforced plastic) with high-quality epoxy resin and fibreglass.",
    highlights: ["Fibreglass-reinforced plastic", "High-grade epoxy resin"],
    specs: [{ label: "Material", value: "FRP with epoxy resin" }],
    family: "air-handling",
    industries: ["spinning"],
    image: spinningDuct,
    imageAlt: "Blue FRP duct sections including an elbow and a straight run",
    imageTreatment: "cutout",
    maxDisplayWidth: 1000,
  },
  {
    slug: "floor-suction-grill",
    name: "Floor Suction Grill",
    summary: "Circulates air evenly with the highest flow efficiency.",
    description: "Designed to supply and circulate air evenly with the highest flow efficiency.",
    highlights: ["Even air circulation", "High flow efficiency"],
    specs: [],
    family: "air-handling",
    industries: ["weaving", "spinning"],
    image: floorSuctionGrill,
    imageAlt: "Two grey floor suction grill profiles",
    imageTreatment: "cutout",
    maxDisplayWidth: 900,
  },
] as const satisfies readonly Product[];

export type ProductSlug = (typeof products)[number]["slug"];

export const productFamilies = [
  {
    slug: "air-handling",
    name: "Air Handling & Humidification",
    shortName: "Air Handling",
    summary:
      "Air washers, package A/C units, diffusers, dampers and ducting that condition and distribute air across the mill.",
  },
  {
    slug: "fans",
    name: "Industrial Fans",
    shortName: "Fans",
    summary: "Axial, radial and material-transport fans engineered for efficiency at every duty.",
  },
  {
    slug: "filtration",
    name: "Filtration & Waste Collection",
    shortName: "Filtration",
    summary:
      "Rotary filters, separators, compactors and balers that capture lint, dust and fibre at the source.",
  },
  {
    slug: "controls",
    name: "Controls & Automation",
    shortName: "Controls",
    summary: "AURA 5.0, HMIs, PLC panels and precision instruments that keep conditions on target.",
  },
] as const satisfies readonly ProductFamily[];

const productIndex = new Map<string, Product>(products.map((product) => [product.slug, product]));

export function getProduct(slug: ProductSlug): Product {
  const product = productIndex.get(slug);
  if (!product) throw new Error(`Unknown product slug: ${slug}`);
  return product;
}

export function getProductsByIndustry(industry: IndustrySlug): readonly Product[] {
  return products.filter((product) => product.industries.some((tag) => tag === industry));
}

export function getProductsByFamily(family: ProductFamilySlug): readonly Product[] {
  return products.filter((product) => product.family === family);
}

export function productIndustryNames(product: Product): string {
  return product.industries.map((slug) => getIndustry(slug).shortName).join(" · ");
}

export function productLeadSpec(product: Product): Spec {
  return product.specs[0] ?? { label: "Feature", value: product.highlights[0] };
}
