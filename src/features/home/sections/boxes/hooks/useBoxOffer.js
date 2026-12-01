import { useState } from "react";
import { loadMockBoxOffer } from "../data/box-offer";

export function useBoxOffer() {
  const [offer] = useState(loadMockBoxOffer);
  return offer;
}
