import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";
import positive_icon from "../assets/positive.png";
import neutral_icon from "../assets/neutral.png";
import negative_icon from "../assets/negative.png";
import Header from '../Header/Header';

const Dealer = () => {
  const [dealer, setDealer] = useState({});
  const [reviews, setReviews] = useState([]);
  const [unreviewed, setUnreviewed] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const params = useParams();
  const id = params.id;
  const rootUrl = window.location.origin + "/";
  const postReviewUrl = `${rootUrl}postreview/${id}`;

  const sentiIcon = (sentiment) => {
    if (sentiment === "positive") return positive_icon;
    if (sentiment === "negative") return negative_icon;
    return neutral_icon;
  };

  const sentiClass = (sentiment) => {
    if (sentiment === "positive") return "sentiment_badge sentiment_positive";
    if (sentiment === "negative") return "sentiment_badge sentiment_negative";
    return "sentiment_badge sentiment_neutral";
  };

  useEffect(() => {
    const dealerUrl = `${rootUrl}djangoapp/dealer/${id}`;
    const reviewsUrl = `${rootUrl}djangoapp/reviews/dealer/${id}`;

    const fetchDealer = async () => {
      const res = await fetch(dealerUrl, { method: "GET" });
      const retobj = await res.json();
      if (retobj.status === 200 && Array.isArray(retobj.dealer) && retobj.dealer.length > 0) {
        setDealer(retobj.dealer[0]);
      }
    };

    const fetchReviews = async () => {
      const res = await fetch(reviewsUrl, { method: "GET" });
      const retobj = await res.json();
      if (retobj.status === 200) {
        if (Array.isArray(retobj.reviews) && retobj.reviews.length > 0) {
          setReviews(retobj.reviews);
          setUnreviewed(false);
        } else {
          setUnreviewed(true);
        }
      }
    };

    fetchDealer();
    fetchReviews();
    const user = sessionStorage.getItem("username");
    setIsLoggedIn(Boolean(user && user !== ""));
  }, [id, rootUrl]);

  return (
    <div>
      <Header />
      <main className="dealer_detail_container">
        <div style={{ marginBottom: "1rem" }}>
          <a className="dealer_link" href="/dealers">&larr; Back to All Dealerships</a>
        </div>

        <section className="dealer_hero_card">
          <div>
            <h1>{dealer.full_name || "Loading Dealership..."}</h1>
            {dealer.city && (
              <p className="dealer_address">
                {dealer.address}, {dealer.city}, {dealer.state} &ndash; Zip {dealer.zip}
              </p>
            )}
          </div>
          {isLoggedIn && (
            <a className="write_review_btn" href={postReviewUrl}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span>Write a Review</span>
            </a>
          )}
        </section>

        <h2 className="reviews_section_title">
          Customer Reviews {reviews.length > 0 ? `(${reviews.length})` : ""}
        </h2>

        <div className="reviews_panel">
          {reviews.length === 0 && !unreviewed ? (
            <div className="empty_reviews">Loading reviews...</div>
          ) : unreviewed ? (
            <div className="empty_reviews">
              No reviews yet! Be the first to share your experience.
            </div>
          ) : (
            reviews.map((review, index) => (
              <article className="review_panel" key={review.id || index}>
                <div className="review_top_row">
                  <img
                    src={sentiIcon(review.sentiment)}
                    className="emotion_icon"
                    alt={`${review.sentiment || "neutral"} sentiment`}
                  />
                  <span className={sentiClass(review.sentiment)}>
                    {review.sentiment || "neutral"}
                  </span>
                </div>
                <div className="review">{review.review}</div>
                <div className="reviewer">
                  <strong>{review.name}</strong>
                  {(review.car_make || review.car_model || review.car_year) && (
                    <span>
                      {" "}&middot; {review.car_make} {review.car_model} {review.car_year}
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Dealer;
