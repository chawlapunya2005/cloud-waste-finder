export const formatMoney = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
