import winterImage from "@/assets/images/admin/warm.webp";
import outingsImage from "@/assets/images/admin/play.webp";

/** @typedef {{id: string, name: string, price: number, discount: number, finalPrice: number, hours: number, height: number, ageId: string, age: string, audience: "girls"|"boys"|"unisex", image: string, productIds: string[], products: {id: string, name: string}[]}} ClothingBox */

/** @type {ClothingBox[]} */
export const demoBoxes = [
  {
    id: "demo-box-winter",
    name: "صندوق دفء الشتاء",
    price: 5000,
    discount: 10,
    finalPrice: 4500,
    hours: 48,
    height: 90,
    ageId: "24–36",
    age: "24–36",
    audience: "unisex",
    image: winterImage,
    productIds: ["knit", "stripe", "denim"],
    products: [
      { id: "knit", name: "كنزة العسل مع بنطال" },
      { id: "stripe", name: "طقم المشاوير المخطّط" },
      { id: "denim", name: "سالوبيت الجينز" },
    ],
  },
  {
    id: "demo-box-outings",
    name: "صندوق المشاوير",
    price: 4000,
    discount: 15,
    finalPrice: 3400,
    hours: 24,
    height: 84,
    ageId: "18–24",
    age: "18–24",
    audience: "unisex",
    image: outingsImage,
    productIds: ["stripe", "knit", "denim"],
    products: [
      { id: "stripe", name: "طقم المشاوير المخطّط" },
      { id: "knit", name: "كنزة العسل مع بنطال" },
      { id: "denim", name: "سالوبيت الجينز" },
    ],
  },
];
