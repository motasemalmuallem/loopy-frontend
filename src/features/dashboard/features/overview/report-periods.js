export function groupReportDays(daysData, days) {
  const bucketSize = days === 90 ? 7 : 1;
  // Anchor full weeks at the end of the selected period.
  const firstBucketSize = daysData.length % bucketSize || bucketSize;
  const buckets = [];
  for (let start = 0; start < daysData.length;) {
    const size = start === 0 ? firstBucketSize : bucketSize;
    const group = daysData.slice(start, start + size);
    const bucket = {
      start: group[0].day,
      end: group.at(-1).day,
      count: 0,
    };
    for (const day of group) {
      bucket.count += day.count;
    }
    buckets.push(bucket);
    start += size;
  }
  return buckets;
}
