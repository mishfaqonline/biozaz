// Public feedback is limited to an anonymous aggregate. Free-text messages,
// names, hospital details and identifiers must never leave the server.

const isValidRating = (value) => {
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 1 && rating <= 5;
};

/**
 * Accepts rows that may contain private fields but returns only an aggregate
 * of valid 1-5 ratings. Invalid or missing ratings are ignored safely.
 */
export const summarizePublicRatings = (rows) => {
  const ratings = (Array.isArray(rows) ? rows : [])
    .map((row) => Number(row?.rating))
    .filter(isValidRating);

  if (ratings.length === 0) {
    return { averageRating: null, count: 0 };
  }

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return {
    averageRating: Number((total / ratings.length).toFixed(2)),
    count: ratings.length
  };
};
