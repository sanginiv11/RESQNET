export default function City() {
  return (
    <svg
      className="city"
      preserveAspectRatio="none"
      viewBox="0 0 440 148"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0%" y2="100%">
          <stop stopColor="#d6f3f3" />
          <stop offset="1" stopColor="#fff7e5" />
        </linearGradient>
        <pattern
          id="glass"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <rect width="6" height="6" rx="1" fill="#efffff" opacity=".65" />
        </pattern>
        <g id="tree">
          <path d="M0 0v-14" stroke="#397a7e" strokeWidth="3" />
          <path
            d="M0 -36C-5 -36 -18 -7 0 -8C18 -7 5 -36 0 -36"
            fill="#58b4a5"
          />
          <path d="M0 -34V-8C16 -8 5 -36 0 -34" fill="#348e8d" />
        </g>
        <g id="cloud" fill="white" opacity=".9">
          <path d="M0 0q0 -9 10 -8a12 12 0 0 1 23 -1q10 -1 12 9Z" />
        </g>
        <g id="wheel">
          <circle r="10" fill="#173846" />
          <circle r="5.4" fill="#a9ccd5" />
          <circle r="2.6" fill="#466780" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h440v148H0z" />
      <circle cx="317" cy="58" r="38" fill="#ffdb92" />
      <g className="clouds">
        <use href="#cloud" x="19" y="35" />
        <use href="#cloud" x="279" y="44" />
        <use href="#cloud" x="390" y="24" />
      </g>
      <g className="flight">
        <path
          d="M-20 60Q54 21 105 42T211 34"
          fill="none"
          stroke="#488d9c"
          strokeDasharray="4 5"
          strokeWidth="1.4"
        />
        <g transform="translate(198 18) rotate(-6 30 16)">
          <path d="M0 8l23 8v-4h16q12 1 14 14H29L0 13Z" fill="#ed5054" />
          <path d="M39 14q8 0 12 9H39Z" fill="#194b60" />
          <path
            d="M30 12V7M15 6h33M32 26v4m11-4v4m-16 0h23"
            stroke="#255268"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M30 15v9m-4-4.5h8" stroke="white" strokeWidth="2.5" />
          <circle cx="1" cy="10" r="4" fill="#347584" />
        </g>
      </g>
      {[
        [0, 40, 48],
        [27, 24, 68],
        [50, 42, 50],
        [89, 23, 81],
        [119, 37, 41],
        [152, 28, 57],
        [185, 19, 37],
        [220, 37, 61],
        [264, 25, 44],
        [290, 40, 65],
        [340, 26, 40],
        [363, 30, 73],
        [390, 30, 51],
        [421, 28, 80],
      ].map(([x, w, h], i) => (
        <g key={x}>
          <rect
            x={x}
            y={123 - h}
            width={w}
            height={h}
            rx="2"
            fill={i % 2 ? "#99cfd4" : "#b8dfe0"}
          />
          <rect
            x={x + 4}
            y={128 - h}
            width={w - 8}
            height={h - 5}
            fill="url(#glass)"
          />
        </g>
      ))}
      <path d="M263 124V77h95v47" fill="#77bdc9" />
      <path d="M267 84h86v6h-86zm0 13h86v6h-86z" fill="#e7faf8" />
      <path d="M287 124V60h47v64" fill="white" />
      <path d="M283 61h55" stroke="#39758a" strokeWidth="4" />
      <path d="M310 68v19m-9-9h18" stroke="#eb4955" strokeWidth="6" />
      <path d="M295 96h31v28h-31z" fill="#24667c" />
      <path d="M310 96v28" stroke="#fff" strokeWidth="2" />
      <path
        d="M0 126v-25q13-14 28 0 12-18 28 3 18-14 35 5l142-1q14-15 27-6l16 24h63q9-27 29-15 9-22 26-7 18-15 46-5v27"
        fill="#83c7ac"
      />
      {[8, 36, 72, 228, 249, 357, 398, 432].map((x, i) => (
        <use
          key={x}
          href="#tree"
          transform={
            "translate(" + x + " 125) scale(" + (i % 2 ? 1.42 : 0.9) + ")"
          }
        />
      ))}
      <path d="M0 124h440v24H0z" fill="#5e8491" />
      <path d="M0 126h440" stroke="#e1eee7" strokeWidth="4" />
      <path
        className="road"
        d="M0 140h440"
        stroke="#f9ffff"
        strokeDasharray="24 25"
        strokeWidth="2"
      />
      <path
        d="M0 88H16l4-6 6 17 7-30 7 23 5-8 6 4H80"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        className="ecg"
        d="M0 88H16l4-6 6 17 7-30 7 23 5-8 6 4H80"
        fill="none"
        stroke="#ec3446"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g transform="translate(86 0)">
        <ellipse cx="67" cy="130" rx="70" ry="4" fill="#265169" opacity=".35" />
        <g className="ride">
          <rect
            x="0"
            y="66"
            width="82"
            height="55"
            rx="6"
            fill="#fcffff"
            stroke="#99bfc9"
          />
          <path d="M82 78h24q5 0 9 8l8 14 10 4v17H82Z" fill="#fcffff" />
          <path d="M89 83h17l11 17H89Z" fill="#24607a" />
          <path d="M0 104h133v9H0z" fill="#f04a52" />
          <path d="M-2 119h138" stroke="#284c62" strokeWidth="5" />
          <path d="M42 73v25m-12-12h24" stroke="#ec4651" strokeWidth="8" />
          <path d="M10 72v28M73 72v28" stroke="#ccdee5" strokeWidth="2" />
          <rect x="87" y="71" width="14" height="7" rx="3" fill="#ef424c" />
          <path
            className="beacon"
            d="M83 69l-6-6m17 3v-9m10 12 7-7"
            stroke="#ed5754"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="126" y="107" width="7" height="6" rx="2" fill="#ffda7a" />
        </g>
        <use href="#wheel" x="23" y="121" />
        <use href="#wheel" x="106" y="121" />
      </g>
      <g className="hover">
        <path
          d="M372 80q-19-21-19-34a19 19 0 0 1 38 0q0 13-19 34"
          fill="#ef4552"
        />
        <path
          d="M358 48h7l4-9 6 16 4-7h7"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
