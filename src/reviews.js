export const initialReviews = [
  {id: "review-1", storeId: "s1", customer: {name: "Mia Reyes", email: "mia@paninda.ph"}, stars: 5, text: "Easy pickup and a well-stocked pantry shelf. The store team had my items ready when I arrived.", createdAt: "2026-11-05T09:00:00+08:00", likes: ["luis@paninda.ph", "bea@paninda.ph", "carlo@paninda.ph"]},
  {id: "review-2", storeId: "s1", customer: {name: "Luis Ramos", email: "luis@paninda.ph"}, stars: 4, text: "A convenient stop for everyday essentials. Clear prices and friendly service.", createdAt: "2026-11-06T08:00:00+08:00", likes: ["mia@paninda.ph"]},
  {id: "review-3", storeId: "s2", customer: {name: "Bea Cruz", email: "bea@paninda.ph"}, stars: 5, text: "My go-to store for pantry staples. Everything was packed carefully for pickup.", createdAt: "2026-11-04T10:00:00+08:00", likes: ["mia@paninda.ph", "luis@paninda.ph"]},
  {id: "review-4", storeId: "s3", customer: {name: "Carlo Mendoza", email: "carlo@paninda.ph"}, stars: 4, text: "A handy neighborhood shop with a good selection of snacks.", createdAt: "2026-11-03T11:00:00+08:00", likes: []},
];
export const reviewEmail = email => email?.trim().toLowerCase();
export function ratingSummary(reviews) {return {ratingCount: reviews.length, averageRating: reviews.length ? reviews.reduce((n, r) => n + r.stars, 0) / reviews.length : 0};}
export function sortReviews(reviews, sort) {return [...reviews].sort((a, b) => (sort === "liked" ? b.likes.length - a.likes.length : 0) || new Date(b.createdAt) - new Date(a.createdAt));}
export function saveReview(reviews, storeId, customer, values) {
  if (!customer?.email || !customer?.name) return {error: "Sign in to rate this store."};
  if (!Number.isInteger(values.stars) || values.stars < 1 || values.stars > 5) return {error: "Choose a rating from 1 to 5 stars."};
  const text = values.text?.trim() || "";
  if (text.length > 1000) return {error: "Keep your review within 1,000 characters."};
  const old = reviews.find(r => r.storeId === storeId && reviewEmail(r.customer.email) === reviewEmail(customer.email));
  const updated = {...old, id: old?.id || crypto.randomUUID(), storeId, customer: {name: customer.name, email: reviewEmail(customer.email)}, stars: values.stars, text, createdAt: new Date().toISOString(), likes: old?.likes || []};
  return {reviews: [updated, ...reviews.filter(r => r.id !== updated.id)]};
}
export function toggleReviewLike(reviews, id, email) {
  const key = reviewEmail(email);
  if (!key) return reviews;
  return reviews.map(r => r.id === id && reviewEmail(r.customer.email) !== key ? {...r, likes: r.likes.includes(key) ? r.likes.filter(e => e !== key) : [...r.likes, key]} : r);
}
