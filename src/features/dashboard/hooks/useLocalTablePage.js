import { useState } from "react";
import { getTablePageSize } from "../constants/table-page-size";

export function useLocalTablePage(records) {
  const [size, setSize] = useState(getTablePageSize);
  const [requestedPage, setPage] = useState(1);
  const pages = Math.ceil(records.length / size);
  const page = Math.max(1, Math.min(requestedPage, pages));
  const offset = (page - 1) * size;
  return {
    data: {
      page,
      pages,
      size,
      total: records.length,
      rows: records.slice(offset, offset + size),
    },
    setPage,
    changeSize(value) {
      setSize(getTablePageSize(value));
      setPage(1);
    },
  };
}
