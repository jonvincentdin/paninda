import {useState} from "react";
import {Avatar, Button, Empty, Form, Input, Rate, Select} from "antd";
import {LikeFilled, LikeOutlined, StarFilled} from "@ant-design/icons";
import {ratingSummary, reviewEmail, sortReviews} from "../reviews.js";

export function StoreRating({store}) {
  return <span className="pn-store-rating"><StarFilled/><strong>{store.ratingCount ? store.averageRating.toFixed(1) : "New"}</strong><span>{store.ratingCount ? `(${store.ratingCount} ${store.ratingCount === 1 ? "review" : "reviews"})` : "No ratings yet"}</span></span>;
}
export default function StoreReviews({store, reviews, user, onSave, onLike, onSignIn}) {
  const [sort, setSort] = useState("liked");
  const [editing, setEditing] = useState(false);
  const mine = reviews.find(r => reviewEmail(r.customer.email) === reviewEmail(user?.email));
  const summary = ratingSummary(reviews);
  return <section className="pn-store-reviews" aria-label="Store ratings and reviews">
    <div className="pn-review-heading"><div><h2>From the neighborhood</h2><p>Customer ratings and experiences at {store.name}.</p></div><Button onClick={() => user ? setEditing(!editing) : onSignIn()}>{mine ? "Edit your review" : "Rate this store"}</Button></div>
    <div className="pn-review-summary"><strong>{summary.ratingCount ? summary.averageRating.toFixed(1) : "—"}<span>/ 5</span></strong><div><Rate disabled allowHalf value={Math.round(summary.averageRating * 2) / 2} aria-label={`Average rating ${summary.averageRating.toFixed(1)} out of 5`}/><p>{summary.ratingCount} {summary.ratingCount === 1 ? "customer review" : "customer reviews"}</p></div></div>
    {editing && user && <Form key={mine?.id || "new"} name="pn-store-review" className="pn-review-form" layout="vertical" initialValues={mine || {stars: 0, text: ""}} onFinish={values => {if (onSave(values)) setEditing(false);}}><h3>{mine ? "Your review" : "How was your experience?"}</h3><Form.Item name="stars" label="Your rating" rules={[{validator: (_, value) => value >= 1 ? Promise.resolve() : Promise.reject(new Error("Choose at least one star."))}]}><Rate aria-label="Your star rating"/></Form.Item><Form.Item name="text" label="Your review (optional)"><Input.TextArea rows={3} maxLength={1000} showCount placeholder="What would you like your neighbors to know?"/></Form.Item><div className="pn-review-form-actions"><Button type="primary" htmlType="submit">{mine ? "Update review" : "Post review"}</Button><Button onClick={() => setEditing(false)}>Cancel</Button></div></Form>}
    <div className="pn-review-sort"><h3>{reviews.length ? "Customer reviews" : "Be the first to share"}</h3><Select aria-label="Sort store reviews" value={sort} onChange={setSort} options={[{value: "liked", label: "Most liked"}, {value: "recent", label: "Most recent"}]}/></div>
    {reviews.length ? <div className="pn-review-list">{sortReviews(reviews, sort).map(review => {const own = reviewEmail(review.customer.email) === reviewEmail(user?.email); const liked = review.likes.includes(reviewEmail(user?.email)); return <article key={review.id} className="pn-review"><div className="pn-review-author"><Avatar>{review.customer.name.split(/\s+/).map(n => n[0]).slice(0, 2).join("")}</Avatar><div><strong>{review.customer.name}{own ? " (you)" : ""}</strong><time dateTime={review.createdAt}>{new Intl.DateTimeFormat("en-PH", {month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Singapore"}).format(new Date(review.createdAt))}</time></div></div><Rate disabled value={review.stars} aria-label={`${review.stars} out of 5 stars`}/>{review.text && <p>{review.text}</p>}<Button type="text" icon={liked ? <LikeFilled/> : <LikeOutlined/>} aria-label={`Like review by ${review.customer.name}`} aria-pressed={liked} disabled={own} onClick={() => user ? onLike(review.id) : onSignIn()}>{review.likes.length} {review.likes.length === 1 ? "like" : "likes"}</Button></article>;})}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No reviews yet. Share your experience with this store."/>}
  </section>;
}
