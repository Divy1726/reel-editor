// Authored Rig7 metadata and motion curves, retargeted to live SVG sockets.
// Segmented input masks remain offline for integrity checks.
export const stageTwoRigs = {
  joey: {
    id: "joey",
    canvas: [376, 824],
    skin: [215, 161, 123],
    sourceHash:
      "03843641613865d14e3de3bc840d1801943cd56de20574c727aee91b7310fcc3",
    anchors: {
      mouth: [0.52, 0.205],
      ear: [0.686, 0.14500000000000002],
      neck: [0.5, 0.275],
      hip: [0.5, 0.62],
      shoulder_l: [0.29000000000000004, 0.3],
      shoulder_r: [0.77, 0.3],
    },
    boxes: {
      head: [89, 14, 362, 250],
      torso: [14, 226, 362, 542],
      pelvis: [124, 486, 274, 567],
      arm_l: [14, 231, 157, 592],
      arm_r: [240, 231, 362, 592],
      leg_l: [67, 510, 172, 810],
      leg_r: [172, 510, 299, 810],
    },
    bones: {
      arm_l: {
        root: [0.29, 0.3],
        mid: [0.2274, 0.5082],
        end: [0.2274, 0.7184],
        l1: 0.2174,
        l2: 0.2102,
      },
      arm_r: {
        root: [0.77, 0.3],
        mid: [0.8005, 0.5082],
        end: [0.8005, 0.7184],
        l1: 0.2104,
        l2: 0.2102,
      },
      leg_l: {
        root: [0.3178, 0.62],
        mid: [0.3178, 0.8083],
        end: [0.3178, 0.983],
        l1: 0.1883,
        l2: 0.1747,
      },
      leg_r: {
        root: [0.6263, 0.62],
        mid: [0.6263, 0.8083],
        end: [0.6263, 0.983],
        l1: 0.1883,
        l2: 0.1747,
      },
      head: { root: [0.5, 0.275] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  rachel: {
    id: "rachel",
    canvas: [377, 871],
    skin: [220, 176, 141],
    sourceHash:
      "486e342a31933326b3ad52c52198a5656ca25d6ff663e20b3b2898b0eb116989",
    anchors: {
      mouth: [0.5, 0.218],
      ear: [0.656, 0.16499999999999998],
      neck: [0.5, 0.295],
      hip: [0.5, 0.62],
      shoulder_l: [0.26, 0.32],
      shoulder_r: [0.74, 0.32],
    },
    boxes: {
      head: [43, 14, 282, 282],
      torso: [14, 256, 356, 574],
      pelvis: [113, 514, 263, 600],
      arm_l: [14, 261, 147, 627],
      arm_r: [229, 261, 362, 627],
      leg_l: [60, 540, 232, 857],
      leg_r: [232, 540, 363, 827],
    },
    bones: {
      arm_l: {
        root: [0.26, 0.32],
        mid: [0.2135, 0.5182],
        end: [0.2135, 0.7199],
        l1: 0.2036,
        l2: 0.2017,
      },
      arm_r: {
        root: [0.74, 0.32],
        mid: [0.7838, 0.5182],
        end: [0.7838, 0.7199],
        l1: 0.203,
        l2: 0.2017,
      },
      leg_l: {
        root: [0.3873, 0.62],
        mid: [0.3873, 0.8092],
        end: [0.3873, 0.9839],
        l1: 0.1892,
        l2: 0.1747,
      },
      leg_r: {
        root: [0.7891, 0.62],
        mid: [0.7891, 0.7913],
        end: [0.7891, 0.9495],
        l1: 0.1713,
        l2: 0.1582,
      },
      head: { root: [0.5, 0.295] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  monica: {
    id: "monica",
    canvas: [459, 816],
    skin: [226, 188, 161],
    sourceHash:
      "631a0dc8047e6a545a7055f3a028feb5c3dde0924c12af580fce97b97c871f1d",
    anchors: {
      mouth: [0.42, 0.235],
      ear: [0.5, 0.19],
      neck: [0.5, 0.295],
      hip: [0.5, 0.62],
      shoulder_l: [0.26, 0.32],
      shoulder_r: [0.74, 0.32],
    },
    boxes: {
      head: [78, 14, 445, 264],
      torso: [14, 240, 380, 537],
      pelvis: [137, 481, 277, 562],
      arm_l: [14, 245, 179, 586],
      arm_r: [279, 245, 380, 586],
      leg_l: [60, 505, 193, 802],
      leg_r: [193, 505, 302, 791],
    },
    bones: {
      arm_l: {
        root: [0.26, 0.32],
        mid: [0.2102, 0.5175],
        end: [0.2102, 0.7181],
        l1: 0.2037,
        l2: 0.2006,
      },
      arm_r: {
        root: [0.74, 0.32],
        mid: [0.7179, 0.5175],
        end: [0.7179, 0.7181],
        l1: 0.1987,
        l2: 0.2006,
      },
      leg_l: {
        root: [0.2756, 0.62],
        mid: [0.2756, 0.8081],
        end: [0.2756, 0.9828],
        l1: 0.1881,
        l2: 0.1747,
      },
      leg_r: {
        root: [0.5392, 0.62],
        mid: [0.5392, 0.8011],
        end: [0.5392, 0.9694],
        l1: 0.1811,
        l2: 0.1683,
      },
      head: { root: [0.5, 0.295] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  dekisugi: {
    id: "dekisugi",
    canvas: [208, 478],
    skin: [252, 211, 159],
    sourceHash:
      "731324b758b5401d0b1ba92c0c59531409ab3c002b3368dc5d48b081b28c8172",
    anchors: {
      mouth: [0.51, 0.235],
      ear: [0.7076, 0.19],
      neck: [0.5, 0.32],
      hip: [0.5, 0.6],
      shoulder_l: [0.27, 0.345],
      shoulder_r: [0.75, 0.345],
    },
    boxes: {
      head: [20, 14, 189, 166],
      torso: [30, 152, 194, 305],
      pelvis: [64, 272, 147, 319],
      arm_l: [25, 155, 83, 333],
      arm_r: [128, 155, 194, 333],
      leg_l: [14, 286, 105, 464],
      leg_r: [105, 286, 189, 464],
    },
    bones: {
      arm_l: {
        root: [0.27, 0.345],
        mid: [0.2596, 0.5179],
        end: [0.2596, 0.6967],
        l1: 0.1732,
        l2: 0.1788,
      },
      arm_r: {
        root: [0.75, 0.345],
        mid: [0.774, 0.5179],
        end: [0.774, 0.6967],
        l1: 0.1746,
        l2: 0.1788,
      },
      leg_l: {
        root: [0.2861, 0.6],
        mid: [0.2861, 0.792],
        end: [0.2861, 0.9707],
        l1: 0.192,
        l2: 0.1787,
      },
      leg_r: {
        root: [0.7067, 0.6],
        mid: [0.7067, 0.792],
        end: [0.7067, 0.9707],
        l1: 0.192,
        l2: 0.1787,
      },
      head: { root: [0.5, 0.32] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  shizuka: {
    id: "shizuka",
    canvas: [345, 472],
    skin: [253, 215, 162],
    sourceHash:
      "98f0901458a2d3f5904e744d243effd6c8f287b52ec61c2b7e63c5e87d5824c4",
    anchors: {
      mouth: [0.48, 0.24],
      ear: [0.6776, 0.195],
      neck: [0.5, 0.325],
      hip: [0.5, 0.6],
      shoulder_l: [0.24, 0.35],
      shoulder_r: [0.72, 0.35],
    },
    boxes: {
      head: [14, 14, 261, 167],
      torso: [14, 153, 331, 301],
      pelvis: [96, 269, 207, 316],
      arm_l: [14, 156, 127, 330],
      arm_r: [203, 156, 331, 320],
      leg_l: [45, 283, 212, 458],
      leg_r: [212, 442, 215, 458],
    },
    bones: {
      arm_l: {
        root: [0.24, 0.35],
        mid: [0.2043, 0.5222],
        end: [0.2043, 0.6992],
        l1: 0.1759,
        l2: 0.177,
      },
      arm_r: {
        root: [0.72, 0.35],
        mid: [0.7739, 0.5112],
        end: [0.7739, 0.678],
        l1: 0.17,
        l2: 0.1668,
      },
      leg_l: {
        root: [0.3725, 0.6],
        mid: [0.3725, 0.7924],
        end: [0.3725, 0.9703],
        l1: 0.1924,
        l2: 0.1779,
      },
      leg_r: {
        root: [0.6188, 0.6],
        mid: [0.6188, 0.9541],
        end: [0.6188, 0.9703],
        l1: 0.3541,
        l2: 0.0162,
      },
      head: { root: [0.5, 0.325] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  nobita: {
    id: "nobita",
    canvas: [230, 454],
    skin: [248, 220, 175],
    sourceHash:
      "950c6d3237cde89e226d67c0d3306a22d8c52b8e1995793a1d2d73bb5858e22e",
    anchors: {
      mouth: [0.48, 0.255],
      ear: [0.6984, 0.21000000000000002],
      neck: [0.5, 0.34],
      hip: [0.5, 0.6],
      shoulder_l: [0.24, 0.365],
      shoulder_r: [0.72, 0.365],
    },
    boxes: {
      head: [14, 14, 201, 167],
      torso: [52, 154, 216, 290],
      pelvis: [90, 259, 156, 303],
      arm_l: [54, 156, 85, 246],
      arm_r: [135, 156, 216, 317],
      leg_l: [50, 395, 87, 439],
      leg_r: [87, 272, 213, 440],
    },
    bones: {
      arm_l: {
        root: [0.24, 0.365],
        mid: [0.3022, 0.4467],
        end: [0.3022, 0.5419],
        l1: 0.1027,
        l2: 0.0952,
      },
      arm_r: {
        root: [0.72, 0.365],
        mid: [0.763, 0.528],
        end: [0.763, 0.6982],
        l1: 0.1686,
        l2: 0.1702,
      },
      leg_l: {
        root: [0.2978, 0.6],
        mid: [0.2978, 0.9204],
        end: [0.2978, 0.967],
        l1: 0.3204,
        l2: 0.0466,
      },
      leg_r: {
        root: [0.6522, 0.6],
        mid: [0.6522, 0.7915],
        end: [0.6522, 0.9692],
        l1: 0.1915,
        l2: 0.1777,
      },
      head: { root: [0.5, 0.34] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  shinchan: {
    id: "shinchan",
    canvas: [239, 372],
    skin: [212, 173, 127],
    sourceHash:
      "2319da6cca8519b8c0226f48bf15924d62d47c2bd43c11f8c0f733f38f06e958",
    anchors: {
      mouth: [0.47, 0.345],
      ear: [0.73, 0.3],
      neck: [0.5, 0.43],
      hip: [0.5, 0.6],
      shoulder_l: [0.22999999999999998, 0.45499999999999996],
      shoulder_r: [0.71, 0.45499999999999996],
    },
    boxes: {
      head: [14, 14, 225, 170],
      torso: [16, 159, 218, 237],
      pelvis: [64, 212, 160, 249],
      arm_l: [16, 162, 86, 260],
      arm_r: [138, 162, 218, 260],
      leg_l: [14, 223, 109, 354],
      leg_r: [109, 223, 206, 358],
    },
    bones: {
      arm_l: {
        root: [0.23, 0.455],
        mid: [0.2134, 0.5725],
        end: [0.2134, 0.6989],
        l1: 0.1187,
        l2: 0.1264,
      },
      arm_r: {
        root: [0.71, 0.455],
        mid: [0.7448, 0.5725],
        end: [0.7448, 0.6989],
        l1: 0.1225,
        l2: 0.1264,
      },
      leg_l: {
        root: [0.2573, 0.6],
        mid: [0.2573, 0.7826],
        end: [0.2573, 0.9516],
        l1: 0.1826,
        l2: 0.169,
      },
      leg_r: {
        root: [0.659, 0.6],
        mid: [0.659, 0.7882],
        end: [0.659, 0.9624],
        l1: 0.1882,
        l2: 0.1742,
      },
      head: { root: [0.5, 0.43] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  nene: {
    id: "nene",
    canvas: [282, 453],
    skin: [252, 212, 169],
    sourceHash:
      "3a7d3f7227df6cddf1c8e1a4fed7028bbef1f662a4740cb5739f7f75226e0b44",
    anchors: {
      mouth: [0.48, 0.235],
      ear: [0.6776, 0.19],
      neck: [0.5, 0.32],
      hip: [0.5, 0.6],
      shoulder_l: [0.24, 0.345],
      shoulder_r: [0.72, 0.345],
    },
    boxes: {
      head: [14, 14, 268, 157],
      torso: [52, 144, 247, 289],
      pelvis: [78, 258, 191, 302],
      arm_l: [45, 147, 104, 316],
      arm_r: [166, 147, 247, 316],
      leg_l: [45, 271, 126, 436],
      leg_r: [126, 271, 223, 439],
    },
    bones: {
      arm_l: {
        root: [0.24, 0.345],
        mid: [0.2642, 0.5185],
        end: [0.2642, 0.6976],
        l1: 0.1752,
        l2: 0.1791,
      },
      arm_r: {
        root: [0.72, 0.345],
        mid: [0.7323, 0.5185],
        end: [0.7323, 0.6976],
        l1: 0.1739,
        l2: 0.1791,
      },
      leg_l: {
        root: [0.3032, 0.6],
        mid: [0.3032, 0.7876],
        end: [0.3032, 0.9625],
        l1: 0.1876,
        l2: 0.1749,
      },
      leg_r: {
        root: [0.6188, 0.6],
        mid: [0.6188, 0.7911],
        end: [0.6188, 0.9691],
        l1: 0.1911,
        l2: 0.178,
      },
      head: { root: [0.5, 0.32] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  "ai-chan": {
    id: "ai-chan",
    canvas: [252, 469],
    skin: [250, 214, 171],
    sourceHash:
      "9f77ac3afa67caf9482e87f8663954d8ffc45f16a2bb0c204134399fc520ff34",
    anchors: {
      mouth: [0.47, 0.225],
      ear: [0.6468, 0.18],
      neck: [0.5, 0.31],
      hip: [0.5, 0.6],
      shoulder_l: [0.22999999999999998, 0.335],
      shoulder_r: [0.71, 0.335],
    },
    boxes: {
      head: [32, 14, 212, 159],
      torso: [24, 145, 238, 299],
      pelvis: [68, 267, 168, 313],
      arm_l: [14, 148, 90, 327],
      arm_r: [146, 148, 238, 327],
      leg_l: [14, 281, 104, 448],
      leg_r: [104, 281, 226, 455],
    },
    bones: {
      arm_l: {
        root: [0.23, 0.335],
        mid: [0.2063, 0.514],
        end: [0.2063, 0.6972],
        l1: 0.1806,
        l2: 0.1832,
      },
      arm_r: {
        root: [0.71, 0.335],
        mid: [0.7619, 0.514],
        end: [0.7619, 0.6972],
        l1: 0.1864,
        l2: 0.1832,
      },
      leg_l: {
        root: [0.2341, 0.6],
        mid: [0.2341, 0.7843],
        end: [0.2341, 0.9552],
        l1: 0.1843,
        l2: 0.1709,
      },
      leg_r: {
        root: [0.6548, 0.6],
        mid: [0.6548, 0.7921],
        end: [0.6548, 0.9701],
        l1: 0.1921,
        l2: 0.178,
      },
      head: { root: [0.5, 0.31] },
      torso: { root: [0.5, 0.6] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  peter: {
    id: "peter",
    canvas: [436, 800],
    skin: [246, 191, 160],
    sourceHash:
      "a055861da823f125d241040bd6464c7606f2fc6db10c539b307f05f040881714",
    anchors: {
      mouth: [0.5, 0.242],
      ear: [0.68, 0.2],
      neck: [0.5, 0.32],
      hip: [0.5, 0.62],
      shoulder_l: [0.26, 0.345],
      shoulder_r: [0.74, 0.345],
    },
    boxes: {
      head: [1, 0, 435, 280],
      torso: [0, 256, 436, 528],
      pelvis: [100, 472, 335, 552],
      arm_l: [0, 260, 153, 576],
      arm_r: [282, 260, 436, 576],
      leg_l: [10, 496, 225, 800],
      leg_r: [225, 496, 426, 800],
    },
    bones: {
      arm_l: {
        root: [0.26, 0.345],
        mid: [0.1755, 0.5304],
        end: [0.1755, 0.72],
        l1: 0.2037,
        l2: 0.1896,
      },
      arm_r: {
        root: [0.74, 0.345],
        mid: [0.8234, 0.5304],
        end: [0.8234, 0.72],
        l1: 0.2033,
        l2: 0.1896,
      },
      leg_l: {
        root: [0.2695, 0.62],
        mid: [0.2695, 0.8176],
        end: [0.2695, 1.0],
        l1: 0.1976,
        l2: 0.1824,
      },
      leg_r: {
        root: [0.7466, 0.62],
        mid: [0.7466, 0.8176],
        end: [0.7466, 1.0],
        l1: 0.1976,
        l2: 0.1824,
      },
      head: { root: [0.5, 0.32] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  lois: {
    id: "lois",
    canvas: [412, 834],
    skin: [248, 207, 168],
    sourceHash:
      "413e59c7beeb3373ed04ca401e9f05d3738a728616bce2f93d78fc65028f88df",
    anchors: {
      mouth: [0.5, 0.2],
      ear: [0.656, 0.15500000000000003],
      neck: [0.5, 0.28500000000000003],
      hip: [0.5, 0.62],
      shoulder_l: [0.26, 0.31],
      shoulder_r: [0.74, 0.31],
    },
    boxes: {
      head: [36, 14, 398, 262],
      torso: [14, 237, 360, 550],
      pelvis: [123, 492, 248, 575],
      arm_l: [14, 242, 160, 600],
      arm_r: [251, 242, 360, 600],
      leg_l: [52, 517, 196, 820],
      leg_r: [196, 517, 334, 816],
    },
    bones: {
      arm_l: {
        root: [0.26, 0.31],
        mid: [0.2112, 0.5134],
        end: [0.2112, 0.7194],
        l1: 0.2092,
        l2: 0.206,
      },
      arm_r: {
        root: [0.74, 0.31],
        mid: [0.7415, 0.5134],
        end: [0.7415, 0.7194],
        l1: 0.2034,
        l2: 0.206,
      },
      leg_l: {
        root: [0.301, 0.62],
        mid: [0.301, 0.8088],
        end: [0.301, 0.9832],
        l1: 0.1888,
        l2: 0.1744,
      },
      leg_r: {
        root: [0.6432, 0.62],
        mid: [0.6432, 0.8063],
        end: [0.6432, 0.9784],
        l1: 0.1863,
        l2: 0.1721,
      },
      head: { root: [0.5, 0.28500000000000003] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  brian: {
    id: "brian",
    canvas: [480, 797],
    skin: [227, 218, 198],
    sourceHash:
      "d675b8c1d8003c03e3e7f5ef5601d9e14ac4c049068eb4a10add46ba34f6ec49",
    anchors: {
      mouth: [0.55, 0.24],
      ear: [0.7268000000000001, 0.195],
      neck: [0.5, 0.325],
      hip: [0.5, 0.66],
      shoulder_l: [0.31000000000000005, 0.35],
      shoulder_r: [0.79, 0.35],
    },
    boxes: {
      head: [53, 14, 466, 282],
      torso: [14, 259, 466, 557],
      pelvis: [168, 503, 342, 581],
      arm_l: [14, 263, 211, 605],
      arm_r: [316, 263, 465, 504],
      leg_l: [14, 526, 296, 783],
      leg_r: [296, 526, 328, 779],
    },
    bones: {
      arm_l: {
        root: [0.31, 0.35],
        mid: [0.2344, 0.5531],
        end: [0.2344, 0.7591],
        l1: 0.2167,
        l2: 0.206,
      },
      arm_r: {
        root: [0.79, 0.35],
        mid: [0.8135, 0.4872],
        end: [0.8135, 0.6324],
        l1: 0.1392,
        l2: 0.1452,
      },
      leg_l: {
        root: [0.3229, 0.66],
        mid: [0.3229, 0.8277],
        end: [0.3229, 0.9824],
        l1: 0.1677,
        l2: 0.1547,
      },
      leg_r: {
        root: [0.65, 0.66],
        mid: [0.65, 0.825],
        end: [0.65, 0.9774],
        l1: 0.165,
        l2: 0.1524,
      },
      head: { root: [0.5, 0.325] },
      torso: { root: [0.5, 0.66] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  "johnny-bravo": {
    id: "johnny-bravo",
    canvas: [556, 826],
    skin: [245, 206, 168],
    sourceHash:
      "b1ca8ef3d6d2898720d19e34e50c9088fd37f541a3fe28de2065fba3994ecc73",
    anchors: {
      mouth: [0.5, 0.4],
      ear: [0.6, 0.28],
      neck: [0.5, 0.445],
      hip: [0.5, 0.62],
      shoulder_l: [0.26, 0.47],
      shoulder_r: [0.74, 0.47],
    },
    boxes: {
      head: [0, 0, 501, 391],
      torso: [0, 367, 533, 545],
      pelvis: [134, 488, 378, 569],
      arm_l: [0, 372, 195, 578],
      arm_r: [360, 372, 556, 594],
      leg_l: [152, 512, 343, 826],
      leg_r: [343, 512, 556, 823],
    },
    bones: {
      arm_l: {
        root: [0.26, 0.47],
        mid: [0.1754, 0.58],
        end: [0.1754, 0.6998],
        l1: 0.1388,
        l2: 0.1198,
      },
      arm_r: {
        root: [0.74, 0.47],
        mid: [0.8237, 0.5901],
        end: [0.8237, 0.7191],
        l1: 0.1464,
        l2: 0.129,
      },
      leg_l: {
        root: [0.4451, 0.62],
        mid: [0.4451, 0.8175],
        end: [0.4451, 1.0],
        l1: 0.1975,
        l2: 0.1825,
      },
      leg_r: {
        root: [0.8085, 0.62],
        mid: [0.8085, 0.8156],
        end: [0.8085, 0.9964],
        l1: 0.1956,
        l2: 0.1808,
      },
      head: { root: [0.5, 0.445] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  mitzi: {
    id: "mitzi",
    canvas: [331, 920],
    skin: [205, 120, 60],
    sourceHash: "mitzi-approved-plate",
    anchors: {
      mouth: [0.52, 0.145],
      ear: [0.6, 0.125],
      neck: [0.5, 0.19],
      hip: [0.5, 0.42],
      shoulder_l: [0.3, 0.25],
      shoulder_r: [0.68, 0.21],
    },
    boxes: {
      head: [46, 0, 331, 201],
      torso: [0, 174, 326, 422],
      pelvis: [119, 359, 225, 450],
      arm_l: [0, 175, 142, 496],
      arm_r: [201, 27, 331, 496],
      leg_l: [28, 386, 165, 900],
      leg_r: [165, 386, 330, 920],
    },
    bones: {
      arm_l: {
        root: [0.3, 0.25],
        mid: [0.2145, 0.3717],
        end: [0.2145, 0.5391],
        l1: 0.1487,
        l2: 0.1674,
      },
      arm_r: {
        root: [0.68, 0.21],
        mid: [0.8036, 0.2944],
        end: [0.8036, 0.5391],
        l1: 0.1497,
        l2: 0.2447,
      },
      leg_l: {
        root: [0.2915, 0.42],
        mid: [0.2915, 0.7101],
        end: [0.2915, 0.9783],
        l1: 0.2901,
        l2: 0.2682,
      },
      leg_r: {
        root: [0.7477, 0.42],
        mid: [0.7477, 0.7214],
        end: [0.7477, 1.0],
        l1: 0.3014,
        l2: 0.2786,
      },
      head: { root: [0.5, 0.19] },
      torso: { root: [0.5, 0.42] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  popeye: {
    id: "popeye",
    canvas: [242, 452],
    skin: [201, 161, 124],
    sourceHash:
      "4be5930bc2f836f64a6f17c792e06a9a68363379a7b2d423144539bd4696dcb3",
    anchors: {
      mouth: [0.48, 0.24],
      ear: [0.636, 0.195],
      neck: [0.5, 0.325],
      hip: [0.5, 0.62],
      shoulder_l: [0.24, 0.35],
      shoulder_r: [0.72, 0.35],
    },
    boxes: {
      head: [66, 14, 206, 159],
      torso: [14, 146, 223, 298],
      pelvis: [73, 267, 164, 311],
      arm_l: [14, 149, 89, 325],
      arm_r: [142, 149, 223, 325],
      leg_l: [22, 280, 125, 437],
      leg_r: [125, 280, 228, 438],
    },
    bones: {
      arm_l: {
        root: [0.24, 0.35],
        mid: [0.2128, 0.5321],
        end: [0.2128, 0.719],
        l1: 0.1841,
        l2: 0.1869,
      },
      arm_r: {
        root: [0.72, 0.35],
        mid: [0.7541, 0.5321],
        end: [0.7541, 0.719],
        l1: 0.1853,
        l2: 0.1869,
      },
      leg_l: {
        root: [0.3037, 0.62],
        mid: [0.3037, 0.8001],
        end: [0.3037, 0.9668],
        l1: 0.1801,
        l2: 0.1667,
      },
      leg_r: {
        root: [0.7293, 0.62],
        mid: [0.7293, 0.8012],
        end: [0.7293, 0.969],
        l1: 0.1812,
        l2: 0.1678,
      },
      head: { root: [0.5, 0.325] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  olive: {
    id: "olive",
    canvas: [173, 523],
    skin: [245, 206, 168],
    sourceHash:
      "0c180b67a00c70bc085753b49522705fa618b9f125db3a92239f469cde3ae254",
    anchors: {
      mouth: [0.4, 0.16],
      ear: [0.504, 0.115],
      neck: [0.5, 0.245],
      hip: [0.5, 0.62],
      shoulder_l: [0.16000000000000003, 0.27],
      shoulder_r: [0.64, 0.27],
    },
    boxes: {
      head: [14, 14, 125, 143],
      torso: [19, 128, 126, 344],
      pelvis: [46, 309, 91, 360],
      arm_l: [19, 131, 56, 376],
      arm_r: [81, 131, 126, 376],
      leg_l: [14, 324, 106, 502],
      leg_r: [106, 324, 159, 509],
    },
    bones: {
      arm_l: {
        root: [0.16, 0.27],
        mid: [0.2168, 0.4941],
        end: [0.2168, 0.7189],
        l1: 0.2312,
        l2: 0.2248,
      },
      arm_r: {
        root: [0.64, 0.27],
        mid: [0.5983, 0.4941],
        end: [0.5983, 0.7189],
        l1: 0.2279,
        l2: 0.2248,
      },
      leg_l: {
        root: [0.3468, 0.62],
        mid: [0.3468, 0.7965],
        end: [0.3468, 0.9598],
        l1: 0.1765,
        l2: 0.1633,
      },
      leg_r: {
        root: [0.7659, 0.62],
        mid: [0.7659, 0.8034],
        end: [0.7659, 0.9732],
        l1: 0.1834,
        l2: 0.1698,
      },
      head: { root: [0.5, 0.245] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
  "mean-man": {
    id: "mean-man",
    canvas: [300, 533],
    skin: [205, 155, 120],
    sourceHash:
      "2689df5176d64386e4275e5b22624914d475282fa9d5c7df0fe5c34f45b67b1f",
    anchors: {
      mouth: [0.48, 0.24],
      ear: [0.6568, 0.195],
      neck: [0.5, 0.325],
      hip: [0.5, 0.62],
      shoulder_l: [0.24, 0.35],
      shoulder_r: [0.72, 0.35],
    },
    boxes: {
      head: [14, 14, 278, 188],
      torso: [14, 173, 286, 351],
      pelvis: [63, 315, 225, 367],
      arm_l: [14, 176, 99, 383],
      arm_r: [188, 176, 286, 383],
      leg_l: [14, 330, 114, 511],
      leg_r: [114, 330, 268, 519],
    },
    bones: {
      arm_l: {
        root: [0.24, 0.35],
        mid: [0.1883, 0.5322],
        end: [0.1883, 0.7186],
        l1: 0.1894,
        l2: 0.1864,
      },
      arm_r: {
        root: [0.72, 0.35],
        mid: [0.79, 0.5322],
        end: [0.79, 0.7186],
        l1: 0.1952,
        l2: 0.1864,
      },
      leg_l: {
        root: [0.2133, 0.62],
        mid: [0.2133, 0.7957],
        end: [0.2133, 0.9587],
        l1: 0.1757,
        l2: 0.163,
      },
      leg_r: {
        root: [0.6367, 0.62],
        mid: [0.6367, 0.8035],
        end: [0.6367, 0.9737],
        l1: 0.1835,
        l2: 0.1702,
      },
      head: { root: [0.5, 0.325] },
      torso: { root: [0.5, 0.62] },
    },
    expressions: [
      "neutral",
      "happy",
      "shock",
      "angry",
      "laugh",
      "sad",
      "deadpan",
    ],
    visemes: ["X", "A", "B", "C", "D", "E", "F", "G", "H"],
    clips: [
      "idle",
      "talk",
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "wave",
      "shock",
      "laugh",
      "angry",
      "hug",
      "point",
    ],
  },
};
export const RIG7_IDS = Object.keys(stageTwoRigs);

const D = Math.PI / 180;
function ik(root, target, l1, l2, bend = 1) {
  const dx = target[0] - root[0],
    dy = target[1] - root[1];
  const dist = Math.max(1e-6, Math.hypot(dx, dy));
  const reach = Math.max(Math.abs(l1 - l2), Math.min(dist, l1 + l2));
  const ux = dx / dist,
    uy = dy / dist;
  const end = [root[0] + ux * reach, root[1] + uy * reach];
  const cosA = Math.max(
    -1,
    Math.min(1, (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach)),
  );
  const ang =
    Math.atan2(end[1] - root[1], end[0] - root[0]) + bend * Math.acos(cosA);
  return {
    elbow: [root[0] + l1 * Math.cos(ang), root[1] + l1 * Math.sin(ang)],
    end,
    err: Math.hypot(end[0] - target[0], end[1] - target[1]),
  };
}
export function rigPose(id, clip, t, opts = {}) {
  const r = stageTwoRigs[id],
    b = r.bones,
    a = r.anchors;
  const P = {
    root_dx: 0,
    root_dy: 0,
    squash: 0,
    lean: 0,
    head: 0,
    arm_l: [0, 0],
    arm_r: [0, 0],
    leg_l: [0, 0],
    leg_r: [0, 0],
    expr: opts.expression || "neutral",
    viseme: opts.viseme || "X",
    blink: t % 3.1 < 0.09,
    prop: null,
    prop_at: null,
    chair: false,
  };
  const breathe = Math.sin(t * 2.2);
  if (clip === "talk" || (clip === "idle" && opts.talking)) {
    P.expr = opts.expression || "neutral";
    P.head = 3 * Math.sin(t * 5.2);
    P.root_dy = -0.006 * Math.abs(Math.sin(t * 5.2));
    P.arm_r = [-18 - 10 * Math.sin(t * 5.2), -28 - 14 * Math.sin(t * 5.2 + 1)];
    P.arm_l = [6, 10];
  } else if (clip === "walk" || clip === "run") {
    const run = clip === "run",
      dur = run ? 0.46 : 0.8;
    const ph = ((t % dur) / dur) * Math.PI * 2,
      amp = run ? 34 : 24;
    for (const [side, off] of [
      ["leg_l", 0],
      ["leg_r", Math.PI],
    ]) {
      P[side] = [
        Math.sin(ph + off) * amp,
        -Math.max(0, -Math.cos(ph + off)) * (run ? 46 : 30),
      ];
    }
    P.arm_l = [-Math.sin(ph) * amp * 0.75, -14];
    P.arm_r = [Math.sin(ph) * amp * 0.75, 14];
    P.root_dy = -Math.abs(Math.sin(ph)) * (run ? 0.028 : 0.016);
    P.lean = run ? 7 : 3;
    P.head = -P.lean * 0.6;
    if (run) P.expr = "happy";
  } else if (clip === "sit") {
    let k = Math.min(1, t / 0.7);
    k = k * k * (3 - 2 * k);
    P.chair = true;
    P.leg_l = P.leg_r = [-72 * k, 76 * k];
    P.root_dy = 0.22 * k;
    P.lean = 4 * k;
    P.arm_l = [10 * k, 6];
    P.arm_r = [-10 * k, -6];
    P.expr = "happy";
  } else if (clip === "phone" || clip === "drink") {
    const bone = b.arm_l; // right hand holds sandwich/bag/spatula
    const target =
      clip === "phone"
        ? [2 * a.mouth[0] - a.ear[0] - 0.02, a.ear[1] + 0.03]
        : [a.mouth[0] - 0.07, a.mouth[1] + 0.045];
    // Rotating normalized x and y as if they were square opened elbow seams.
    const aspect = r.canvas[0] / r.canvas[1];
    const metric = ([x, y]) => [x * aspect, y];
    const root = metric(bone.root),
      mid = metric(bone.mid),
      tip = metric(bone.end);
    const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    const joint = ik(root, metric(target), dist(root, mid), dist(mid, tip), 1);
    const angle = (u, v) => Math.atan2(v[1] - u[1], v[0] - u[0]) / D;
    const upper = angle(root, joint.elbow) - angle(root, mid);
    P.arm_l = [upper, angle(joint.elbow, joint.end) - angle(mid, tip) - upper];
    P.elbow = joint.elbow;
    const end = [joint.end[0] / aspect, joint.end[1]],
      err = joint.err;

    P.prop = clip === "phone" ? "phone" : "mug";
    P.prop_at = end;
    P.contact_err = err;
    P.head = clip === "phone" ? 5 : -4;
    P.expr = "happy";
    P.arm_r = [-5, -8];
  } else if (clip === "wave") {
    P.arm_r = [-140, -18 + 26 * Math.sin(t * 9)];
    P.expr = "happy";
    P.head = 4 * Math.sin(t * 4.5);
    P.root_dy = -0.01 * Math.abs(Math.sin(t * 4.5));
  } else if (clip === "point") {
    P.arm_r = [-88, -4];
    P.expr = "angry";
    P.lean = 6;
    P.head = -3;
  } else if (clip === "shock") {
    const k = Math.min(1, t / 0.16),
      over = 1 + 0.25 * Math.sin(Math.min(1, t / 0.4) * Math.PI);
    P.expr = "shock";
    P.viseme = "H";
    P.arm_l = [52 * k * over, 30];
    P.arm_r = [-52 * k * over, -30];
    P.root_dy = -0.03 * k;
    P.squash = -0.05 * k;
    P.head = -6 * k;
  } else if (clip === "laugh") {
    P.expr = "laugh";
    P.viseme = "H";
    P.root_dy = -0.014 * Math.abs(Math.sin(t * 10));
    P.squash = 0.03 * Math.sin(t * 10);
    P.head = -8 + 4 * Math.sin(t * 10);
    P.arm_l = [16, 34];
    P.arm_r = [-16, -34];
  } else if (clip === "angry") {
    P.expr = "angry";
    P.viseme = "G";
    P.lean = 8;
    P.head = 5;
    P.arm_l = [24 + 3 * Math.sin(t * 30), 42];
    P.arm_r = [-24 - 3 * Math.sin(t * 30), -42];
  } else if (clip === "hug") {
    let k = Math.min(1, t / 0.6);
    k = k * k * (3 - 2 * k);
    P.arm_l = [58 * k, 38 * k];
    P.arm_r = [-58 * k, -38 * k];
    P.lean = 9 * k;
    P.root_dx = 0.05 * k;
    P.expr = "happy";
    P.head = 7 * k;
  } else {
    // idle
    P.root_dy = -0.004 * breathe;
    P.squash = 0.012 * breathe;
    P.arm_l = [2.5 * breathe, 3];
    P.arm_r = [-2.5 * breathe, -3];
    P.head = 2 * Math.sin(t * 0.9);
  }
  if (opts.viseme) P.viseme = opts.viseme;
  if (opts.expression) P.expr = opts.expression;
  return P;
}

// Use the authored bone proportions and acting curves on live sockets.
// The stage gait, prop solver and dialogue cues own their respective clocks.
export function bindMotion(art, body) {
  const rig = stageTwoRigs[art.id];
  if (!rig) return null;
  const bone = rig.bones.arm_l;
  const ratio = bone.l1 / (bone.l1 + bone.l2);
  const reach = Math.max(
    0.48,
    Math.min(0.99, (art.hip - art.shoulderY) * art.scale + 0.16),
  );
  return {
    ...body,
    reach,
    upperArm: reach * ratio,
    forearm: reach * (1 - ratio),
  };
}
export function motionAt(id, action, pose, frame, beat, gain) {
  const name =
    { Point: "point", Wave: "wave", Laugh: "laugh", Argue: "angry" }[action] ||
    ([
      "walk",
      "run",
      "sit",
      "phone",
      "drink",
      "hug",
      "shock",
      "angry",
      "laugh",
    ].includes(pose?.clip)
      ? pose.clip
      : frame.speaking
        ? "talk"
        : "idle");
  const clock = ["idle", "walk", "run"].includes(name) ? beat : frame.t;
  const sample = rigPose(id, name, clock, {
    viseme: frame.speaking ? frame.speech.shape || "X" : "X",
    expression: frame.mood,
  });
  const k = Math.max(0, Math.min(1.45, gain));
  const head = sample.head * D * 0.52 * k;
  const lift = (q) => {
    const [u, v] = q < 0 ? sample.arm_l : sample.arm_r;
    return [
      (-Math.sin(u * D) * 0.12 - Math.sin((u + v) * D) * 0.085) * k,
      (Math.cos((u + v) * D) - 1) * 0.11 * k,
    ];
  };
  return {
    name,
    head,
    lift,
    breath: sample.squash * 0.46 * k,
    lean: sample.lean * D * 0.45 * k,
  };
}
