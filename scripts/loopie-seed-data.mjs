export const collection = [
  {
    key: "dress",
    name: "فستان وردي منقّط بفيونكة",
    description:
      "فستان وردي بنقاط بيضاء وأكمام قصيرة مكشكشة، مع فيونكة على الخصر.",
    image: "pink-polka-dot-dress.webp",
    condition: "NEW",
    price: "160",
    rent: "45",
    months: 1,
  },
  {
    key: "sweater",
    name: "كنزة صفراء بنجمة مبتسمة",
    description:
      "كنزة محاكة بياقة دائرية وأساور مضلّعة، مع نجمة صغيرة على الصدر.",
    image: "yellow-star-sweater.webp",
    condition: "USED",
    price: "120",
    rent: "65",
    months: 2,
  },
  {
    key: "denim",
    name: "جاكيت جينز بأزرار خشبية",
    description: "جاكيت جينز أزرق بياقة كلاسيكية وجيبين أماميين وأزرار خشبية.",
    image: "kids-denim-jacket.webp",
    condition: "NEW",
    price: "190",
    rent: "85",
    months: 3,
  },
];

export const boxes = [
  {
    name: "صندوق ألوان الربيع",
    discount: 15,
    hours: 96,
    image: "kids-clothing-gift-box.webp",
  },
  {
    name: "صندوق خزانة الصغار",
    discount: 22,
    hours: 168,
    image: "lavender-storage-box.webp",
  },
  {
    name: "صندوق طبقات الأيام الباردة",
    discount: 30,
    hours: 240,
    image: "kids-clothing-gift-box.webp",
  },
];

export const plans = [
  {
    name: "خطة الأساسيات الشهرية",
    periodPricePoints: "180",
    exchangeFeePoints: "20",
    itemCount: 3,
    periodMonths: 1,
    exchangeLimit: 1,
    status: "ACTIVE",
  },
  {
    name: "خطة تبديل الموسم",
    periodPricePoints: "320",
    exchangeFeePoints: "15",
    itemCount: 5,
    periodMonths: 2,
    exchangeLimit: 2,
    status: "ACTIVE",
  },
  {
    name: "خطة خزانة الفصل",
    periodPricePoints: "460",
    exchangeFeePoints: "10",
    itemCount: 7,
    periodMonths: 3,
    exchangeLimit: 3,
    status: "INACTIVE",
  },
];

export const secondBatch = {
  collection: [
    {
      key: "play-set",
      name: "طقم لعب مخطّط مع شورت آجري",
      description:
        "تيشيرت بأكمام قصيرة بخطوط أخضر مائل للأزرق وكريمي، مع شورت آجري بجيوب وزر عند الخصر.",
      image: "play.webp",
      condition: "NEW",
      price: "145",
      rent: "50",
      months: 1,
    },
    {
      key: "warm-set",
      name: "طقم شتوي بكنزة خردلية وبنطال كحلي",
      description:
        "كنزة محاكة بلون خردلي وياقة دائرية، مع بنطال كحلي مضلّع بأطراف مطويّة.",
      image: "warm.webp",
      condition: "USED",
      price: "175",
      rent: "75",
      months: 2,
    },
    {
      key: "occasion-set",
      name: "طقم مناسبات بصديري أخضر وبابيون",
      description:
        "قميص كريمي بأكمام طويلة مع صديري وشورت أخضر داكن وبابيون بني.",
      image: "suit.webp",
      condition: "NEW",
      price: "225",
      rent: "95",
      months: 3,
    },
  ],
  boxes: [
    {
      name: "صندوق نزهة العطلة",
      discount: 12,
      hours: 96,
      image: "lavender-storage-box.webp",
    },
    {
      name: "صندوق من اللعب للمناسبة",
      discount: 20,
      hours: 144,
      image: "kids-clothing-gift-box.webp",
    },
    {
      name: "صندوق إطلالات الأسبوع",
      discount: 27,
      hours: 216,
      image: "lavender-storage-box.webp",
    },
  ],
  plans: [
    {
      name: "خطة القطع اليومية",
      periodPricePoints: "195",
      exchangeFeePoints: "18",
      itemCount: 4,
      periodMonths: 1,
      exchangeLimit: 1,
      status: "ACTIVE",
    },
    {
      name: "خطة المناسبات والمشاوير",
      periodPricePoints: "350",
      exchangeFeePoints: "15",
      itemCount: 6,
      periodMonths: 2,
      exchangeLimit: 2,
      status: "ACTIVE",
    },
    {
      name: "خطة خزانة العطلة",
      periodPricePoints: "475",
      exchangeFeePoints: "12",
      itemCount: 8,
      periodMonths: 3,
      exchangeLimit: 3,
      status: "INACTIVE",
    },
  ],
};
