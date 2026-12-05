import { tagOrder, type MillBox, type MillDrawing } from "./mill";

const VIEW: MillBox = { x: 0, y: 56, width: 1200, height: 404 };

/** Departments along the floor, in process order (x ranges in drawing units). */
const DEPARTMENTS = [
  { label: "Cotton yard", from: 20, to: 220 },
  { label: "Cleaning", from: 220, to: 372 },
  { label: "Ginning", from: 372, to: 796 },
  { label: "Pressing", from: 796, to: 940 },
  { label: "Filter room", from: 940, to: 1180 },
] as const;

/** Gin stand centres; each sends its lint up to the flue just behind it. */
const GIN_STANDS = [430, 540, 650];
const lintOut = (x: number) => x + 30;
/** Pressure sensors: on the exhaust duct, on the lint flue, across the drum filter. */
const SENSORS = [
  { x: 560, y: 152, stem: "M560 140 V147.5" },
  { x: 600, y: 246, stem: "M600 234 V241.5" },
  { x: 1050, y: 232, stem: "M1040 232 H1045.5" },
];

const r = (value: number) => Math.round(value * 10) / 10;

/** The heap of seed cotton in the yard: a lobed mound on the ground. */
const HEAP = (() => {
  const [cx, base, rx, ry, lobes] = [116, 380, 82, 60, 9];
  const points = Array.from({ length: lobes + 1 }, (_, k) => {
    const angle = Math.PI + (Math.PI * k) / lobes;
    return [cx + Math.cos(angle) * rx, base + Math.sin(angle) * ry] as const;
  });
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let k = 0; k < lobes; k++) {
    const [x1, y1] = points[k];
    const [x2, y2] = points[k + 1];
    const radius = r(Math.hypot(x2 - x1, y2 - y1) * 0.62);
    d += ` A${radius} ${radius} 0 0 1 ${r(x2)} ${r(y2)}`;
  }
  return `${d} Z`;
})();

/** A slice of the mill, full height, starting at `x`: what a phone frames at a time. */
const slice = (x: number, width = 340): MillBox => ({ x, y: VIEW.y, width, height: VIEW.height });

/**
 * The ginning mill as the film sees it: the whole section, the camera's framing for each beat, and
 * the labels pinned to each job's equipment.
 */
export const ginningMill: MillDrawing = {
  view: VIEW,
  wide: {
    opening: VIEW,
    convey: { x: 40, y: 120, width: 880, height: 290 },
    extract: { x: 200, y: 190, width: 1000, height: 240 },
    filter: { x: 300, y: 84, width: 900, height: 300 },
    compact: { x: 920, y: 124, width: 280, height: 276 },
    control: VIEW,
  },
  narrow: {
    // A fly-over, yard to filter room, with everything running.
    opening: [slice(0, 400), slice(800, 400)],
    // Up the telescope, through the separator and its fan, along the lint flue to the condenser.
    convey: [slice(30), slice(300), slice(600)],
    // From the cleaner's pickup along the trash line to the dust collection system.
    extract: [slice(220), slice(560), slice(860)],
    // From the transport fan along the exhaust duct to the filters.
    filter: [slice(260), slice(600), slice(860)],
    compact: [{ x: 930, y: 200, width: 270, height: 220 }],
    // The panels, then the sensors along the lines.
    control: [slice(180), slice(520), slice(860)],
  },
  tags: [
    { zone: "convey", label: "Suction telescope", at: [111, 262], to: [88, 238], align: "end" },
    { zone: "convey", label: "Transport fan", at: [340, 172], to: [360, 196] },
    { zone: "convey", label: "Lint flue", at: [520, 222], to: [536, 198] },
    { zone: "convey", label: "Fibre separator", at: [816, 214], to: [800, 190], align: "end" },
    { zone: "extract", label: "Air dampers", at: [294, 299], to: [312, 318] },
    { zone: "extract", label: "Trash line", at: [500, 402], to: [520, 420] },
    { zone: "extract", label: "Dust collection", at: [1120, 300], to: [1100, 282], align: "end" },
    { zone: "filter", label: "Rotary air filter", at: [976, 178], to: [960, 160], align: "end" },
    { zone: "filter", label: "Package filter", at: [1104, 176], to: [1114, 150] },
    { zone: "filter", label: "Air-tight steel door", at: [946, 330], to: [956, 281] },
    { zone: "compact", label: "Fibre compactor", at: [968, 340], to: [952, 318], align: "end" },
    { zone: "control", label: "Panels", at: [250, 322], to: [234, 300], align: "end" },
    { zone: "control", label: "Pressure sensors", at: [560, 157], to: [580, 182] },
  ],
};

/** A fan's impeller, as on a flow diagram. */
const blades = (x: number, y: number) =>
  `M${x} ${y} q6 -9 0 -12 M${x} ${y} q9 6 12 0 M${x} ${y} q-6 9 0 12 M${x} ${y} q-9 -6 -12 0`;

/** A filter bag's pleats, as a zigzag down a column. */
const pleats = (x: number, top: number, bottom: number) => {
  let d = `M${x} ${top}`;
  for (let y = top + 8, k = 1; y <= bottom; y += 8, k++) d += ` L${x + (k % 2 ? 7 : 0)} ${y}`;
  return d;
};

/**
 * A section through a cotton ginning mill: the yard and its heap of seed cotton on the left, the gin
 * house under its pitched roof (separator and cleaner, gin stands, lint cleaner, condenser over the
 * press) and the filter room on the right. Each job's equipment is a zone (`data-z`) that the film
 * lights up; flows (`mill-flow`) show where the air goes. Not to scale.
 */
export function GinningMill() {
  return (
    <svg
      aria-hidden
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid meet"
      className="mill-svg"
    >
      {/* ---------- Building ---------- */}
      <g className="mill-shell">
        <path d="M8 380 H1192" className="mill-ground" />
        {/*
          Gin house: pitched roof, an opening for the telescope's pipe, and openings into the filter
          room for the exhaust duct and the condenser's air.
        */}
        <path d="M220 380 V161 M220 145 V120 L580 76 L940 120 V126 M940 142 V204 M940 216 V322" />
        {/* Filter room, with openings for the package filter's exhaust and the dust collector's. */}
        <path d="M940 120 H1062 M1074 120 H1184 V244 M1184 256 V380" />
      </g>

      {/* ---------- The seed cotton, heaped in the yard ---------- */}
      <g className="mill-cotton">
        <path d={HEAP} />
        <path
          fill="none"
          d="M62 372 a9 9 0 0 1 18 0 M90 352 a9 9 0 0 1 18 0 M118 362 a9 9 0 0 1 18 0 M146 352 a9 9 0 0 1 18 0 M104 334 a9 9 0 0 1 18 0 M160 372 a9 9 0 0 1 18 0"
        />
      </g>

      {/* ---------- Machines, in process order ---------- */}
      <g className="mill-machine">
        {/* Cylinder cleaner under the separator, its trash hopper below. */}
        <path d="M270 198 V206 M282 198 V206" />
        <path d="M240 206 H330 V258 L296 272 H274 L240 258 Z" />
        {[258, 276, 294, 312].map((x) => (
          <circle key={x} cx={x} cy={228} r={7} />
        ))}
        <path d="M250 244 H320" strokeDasharray="2 3" />
        {/* Distributor: the screw conveyor that feeds every gin stand. */}
        <rect x={336} y={264} width={364} height={14} rx={3} />
        <path d={Array.from({ length: 23 }, (_, k) => `M${344 + k * 15.5} 265.5 l6 11`).join(" ")} />
        {/* Gin stands: feeder on top, the seed roll against the saws. */}
        {GIN_STANDS.map((x) => (
          <g key={x}>
            <path d={`M${x - 6} 278 V282 M${x + 6} 278 V282`} />
            <rect x={x - 30} y={282} width={60} height={18} rx={2} />
            <rect x={x - 36} y={300} width={72} height={80} rx={3} />
            <circle cx={x - 15} cy={330} r={9} />
            <circle cx={x + 6} cy={338} r={16} />
            <path d={`M${x - 36} 366 H${x + 36}`} />
          </g>
        ))}
        {/* Lint cleaner, up on its frame. */}
        <path d="M718 250 V380 M776 250 V380 M718 316 H776" />
        <rect x={712} y={206} width={70} height={44} rx={3} />
        <circle cx={747} cy={228} r={12} />
        {/* Bale press under the condenser, and a finished bale. */}
        <path d="M822 270 V380 M882 270 V380" />
        <rect x={818} y={262} width={68} height={8} rx={2} />
        <rect x={830} y={290} width={44} height={90} rx={2} />
        <path d="M834 330 H870 M834 342 H870 M834 354 H870 M834 366 H870" />
        <rect x={894} y={344} width={38} height={36} rx={2} />
        <path d="M905 344 V380 M921 344 V380 M894 362 H932" />
      </g>

      {/* ---------- 01 Convey: telescope, separator and transport fan, lint flue, condenser ---------- */}
      <g data-z="convey">
        <path
          d="M246 146 H140 A29 29 0 0 0 111 175 V300 M246 160 H140 A15 15 0 0 0 125 175 V300 M111 300 l-5 9 M125 300 l5 9"
          className="mill-part-line"
        />
        <rect x={246} y={134} width={60} height={52} rx={3} className="mill-part" />
        <circle cx={276} cy={160} r={16} className="mill-part-line" />
        <rect x={266} y={186} width={20} height={12} rx={2} className="mill-part" />
        <path d="M306 155 H321 M306 167 H321" className="mill-part-line" />
        <circle cx={334} cy={161} r={13} className="mill-part" />
        <path d={blades(334, 161)} className="mill-part-line" />
        {/* Each gin stand's lint goes up behind the distributor to the flue. */}
        {GIN_STANDS.map((x) => (
          <path
            key={x}
            d={`M${lintOut(x) - 4} 300 V278 M${lintOut(x) + 4} 300 V278 M${lintOut(x) - 4} 264 V234 M${lintOut(x) + 4} 264 V234`}
            className="mill-part-line"
          />
        ))}
        <rect x={456} y={222} width={256} height={12} rx={3} className="mill-part" />
        <rect x={782} y={222} width={34} height={12} rx={2} className="mill-part" />
        <rect x={816} y={196} width={72} height={64} rx={4} className="mill-part" />
        <circle cx={852} cy={228} r={22} className="mill-part-line" />
        <circle cx={852} cy={228} r={15} className="mill-part-line" />
        <path d="M118 308 V175 A22 22 0 0 1 140 153 H276 M276 161 H321" className="mill-flow" />
        {GIN_STANDS.map((x) => (
          <path key={x} d={`M${lintOut(x)} 298 V280 M${lintOut(x)} 262 V228`} className="mill-flow" />
        ))}
        <path d="M460 228 H830 M852 252 V292" className="mill-flow" />
      </g>

      {/* ---------- 02 Extract: pickups and dampers, trash line, dust collection system ---------- */}
      <g data-z="extract">
        <path d="M280 272 V390 M290 272 V390 M742 250 V390 M752 250 V390" className="mill-part-line" />
        {GIN_STANDS.map((x) => (
          <path key={x} d={`M${x - 5} 380 V390 M${x + 5} 380 V390`} className="mill-part-line" />
        ))}
        {[
          { x: 285, y: 292 },
          { x: 747, y: 300 },
        ].map(({ x, y }) => (
          <g key={x}>
            <rect x={x - 9} y={y} width={18} height={14} rx={2} className="mill-part" />
            <path d={`M${x - 6} ${y + 7} H${x + 6}`} className="mill-part-line" />
          </g>
        ))}
        <rect x={272} y={390} width={844} height={12} rx={3} className="mill-part" />
        <path d="M1104 390 V330 H1120 M1116 390 V318 H1120" className="mill-part-line" />
        <rect x={1120} y={268} width={56} height={106} rx={3} className="mill-part" />
        {[1134, 1148, 1162].map((x) => (
          <rect key={x} x={x - 4} y={282} width={8} height={78} rx={4} className="mill-part-line" />
        ))}
        <path d="M1142 268 V263 M1154 268 V263" className="mill-part-line" />
        <circle cx={1148} cy={250} r={13} className="mill-part" />
        <path d={`${blades(1148, 250)} M1160 244 H1194 M1160 256 H1194 M1194 240 V260`} className="mill-part-line" />
        <path d="M285 274 V396 H1110 V324 H1130 M747 252 V396 M1148 268 V250 H1196" className="mill-flow" />
        {GIN_STANDS.map((x) => (
          <path key={x} d={`M${x} 374 V396`} className="mill-flow" />
        ))}
      </g>

      {/* ---------- 03 Filter: exhaust duct, drum filter, package filter, steel door ---------- */}
      <g data-z="filter">
        <path d="M328 148 V140 M340 148 V140 M1018 140 V156 M1030 140 V156 M888 204 H956 M888 216 H956" className="mill-part-line" />
        <rect x={322} y={128} width={708} height={12} rx={3} className="mill-part" />
        <rect x={956} y={156} width={84} height={88} rx={4} className="mill-part" />
        <circle cx={998} cy={200} r={30} className="mill-part-line" />
        <circle cx={998} cy={200} r={21} className="mill-part-line" />
        <path d="M998 179 V221 M977 200 H1019 M983 185 L1013 215 M1013 185 L983 215" className="mill-part-line" />
        <path d="M1040 194 H1056 M1040 206 H1056" className="mill-part-line" />
        <rect x={1056} y={168} width={48} height={88} rx={3} className="mill-part" />
        <path d={`${pleats(1064, 178, 246)} ${pleats(1086, 178, 246)}`} className="mill-part-line" />
        <path d="M1062 168 V98 M1074 168 V98 M1056 98 H1080" className="mill-part-line" />
        <rect x={934} y={322} width={12} height={58} rx={1.5} className="mill-part" />
        <path d="M937 326 V376 M942 350 V354" className="mill-part-line" />
        <path d="M334 148 V134 H1024 V172 M888 210 H970 M1028 200 H1068 V100" className="mill-flow" />
      </g>

      {/* ---------- 04 Compact: fibre compactor and its compacted waste ---------- */}
      <g data-z="compact">
        <path d="M992 244 V318 M1004 244 V318 M1028 366 H1036" className="mill-part-line" />
        <rect x={968} y={318} width={60} height={62} rx={3} className="mill-part" />
        <path d="M980 349 H1016 M1016 349 l-5 -5 M1016 349 l-5 5" className="mill-part-line" />
        <rect x={1036} y={352} width={34} height={28} rx={2} className="mill-part" />
        <path d="M1036 361 H1070 M1036 370 H1070" className="mill-part-line" />
        <path d="M998 236 V326 M1024 366 H1044" className="mill-flow" />
      </g>

      {/* ---------- 05 Control: panels, pressure sensors ---------- */}
      <g data-z="control">
        <rect x={228} y={322} width={20} height={58} rx={1.5} className="mill-part" />
        <path d="M232 330 H244 M232 336 H244 M238 344 V372" className="mill-part-line" />
        <rect x={252} y={330} width={18} height={50} rx={1.5} className="mill-part" />
        <rect x={255} y={336} width={12} height={8} rx={1} className="mill-part-line" />
        <circle cx={258} cy={352} r={1.4} className="mill-dot" />
        <circle cx={264} cy={352} r={1.4} className="mill-dot" />
        {SENSORS.map(({ x, y, stem }) => (
          <g key={x}>
            <path d={stem} className="mill-part-line" />
            <circle cx={x} cy={y} r={9} className="mill-pulse" />
            <circle cx={x} cy={y} r={4.5} className="mill-part" />
            <circle cx={x} cy={y} r={1.5} className="mill-dot" />
          </g>
        ))}
      </g>

      {/* ---------- Leaders from each label to its equipment ---------- */}
      {ginningMill.tags.map((tag) => (
        <g key={tag.label} data-z={tag.zone} className="mill-leader" style={tagOrder(ginningMill.tags, tag)}>
          <path d={`M${tag.at[0]} ${tag.at[1]} L${tag.to[0]} ${tag.to[1]}`} />
          <path d={`M${tag.at[0]} ${tag.at[1]} h0.01`} className="mill-pin" />
        </g>
      ))}

      {/*
        ---------- Departments, as a dimension line under the section ----------
        Names over the line, so a framing that cuts the drawing short of the line still shows them.
      */}
      <g className="mill-dims">
        <path d="M20 446 H1180" />
        {[...new Set(DEPARTMENTS.flatMap((department) => [department.from, department.to]))].map((x) => (
          <path key={x} d={`M${x} 440 V452`} />
        ))}
        {DEPARTMENTS.map((department) => (
          <text key={department.label} x={(department.from + department.to) / 2} y={439} textAnchor="middle">
            {department.label}
          </text>
        ))}
      </g>
    </svg>
  );
}
