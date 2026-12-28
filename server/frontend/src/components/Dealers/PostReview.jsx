import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";
import Header from '../Header/Header';

const PostReview = () => {
  const [dealer, setDealer] = useState({});
  const [review, setReview] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [carmodels, setCarmodels] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const params = useParams();
  const id = params.id;
  const rootUrl = window.location.origin + "/";
  const reviewUrl = `${rootUrl}djangoapp/add_review`;

  const postreview = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    let name =
      (sessionStorage.getItem("firstname") || "") +
      " " +
      (sessionStorage.getItem("lastname") || "");
    name = name.trim();
    if (!name || name.includes("null")) {
      name = sessionStorage.getItem("username") || "";
    }

    if (!name) {
      setErrorMsg("Please log in before submitting a review.");
      return;
    }

    if (!review.trim() || !model || !date || !year) {
      setErrorMsg("All fields are required before submitting your review.");
      return;
    }

    const modelSplit = model.split(" ");
    const makeChosen = modelSplit[0];
    const modelChosen = modelSplit.slice(1).join(" ");

    const jsoninput = JSON.stringify({
      name: name,
      dealership: Number(id),
      review: review.trim(),
      purchase: true,
      purchase_date: date,
      car_make: makeChosen,
      car_model: modelChosen,
      car_year: Number(year),
    });

    setIsSubmitting(true);
    try {
      const res = await fetch(reviewUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: jsoninput,
      });

      const json = await res.json();
      if (res.ok && json.status === 200) {
        window.location.href = `${window.location.origin}/dealer/${id}`;
      } else {
        setErrorMsg(json.message || "Could not submit your review. Please try again.");
      }
    } catch (err) {
      setErrorMsg("Network error while submitting review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const dealerUrl = `${rootUrl}djangoapp/dealer/${id}`;
    const carmodelsUrl = `${rootUrl}djangoapp/get_cars`;

    const fetchDealer = async () => {
      const res = await fetch(dealerUrl, { method: "GET" });
      const retobj = await res.json();
      if (retobj.status === 200 && Array.isArray(retobj.dealer) && retobj.dealer.length > 0) {
        setDealer(retobj.dealer[0]);
      }
    };

    const fetchCars = async () => {
      const res = await fetch(carmodelsUrl, { method: "GET" });
      const retobj = await res.json();
      if (Array.isArray(retobj.CarModels)) {
        setCarmodels(retobj.CarModels);
      }
    };

    fetchDealer();
    fetchCars();
  }, [id, rootUrl]);

  return (
    <div>
      <Header />
      <main className="postreview_wrapper">
        <section className="postreview_card">
          <h1>{dealer.full_name || "Post a Dealership Review"}</h1>
          <p className="postreview_subtitle">
            Share your purchase and service experience. Reviews are analyzed for sentiment automatically.
          </p>

          {errorMsg && (
            <div className="postreview_error" role="alert">
              {errorMsg}
            </div>
          )}

          <form onSubmit={postreview}>
            <div className="postreview_group">
              <label htmlFor="review">Your Review</label>
              <textarea
                id="review"
                className="postreview_textarea"
                rows="5"
                placeholder="Describe your experience with this dealership..."
                value={review}
                required
                onChange={(e) => setReview(e.target.value)}
              />
            </div>

            <div className="postreview_row">
              <div className="postreview_group">
                <label htmlFor="purchase_date">Purchase Date</label>
                <input
                  id="purchase_date"
                  type="date"
                  className="postreview_input"
                  value={date}
                  required
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="postreview_group">
                <label htmlFor="car_year">Car Year</label>
                <input
                  id="car_year"
                  type="number"
                  className="postreview_input"
                  placeholder="2023"
                  min={2015}
                  max={2023}
                  value={year}
                  required
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>
            </div>

            <div className="postreview_group">
              <label htmlFor="cars">Car Make &amp; Model</label>
              <select
                name="cars"
                id="cars"
                className="postreview_select"
                value={model}
                required
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="" disabled>
                  Choose Car Make and Model
                </option>
                {carmodels.map((carmodel, index) => {
                  const label = `${carmodel.CarMake} ${carmodel.CarModel}`;
                  return (
                    <option key={`${label}-${index}`} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="postreview_actions">
              <button className="postreview" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Post Review"}
              </button>
              <a className="postreview_cancel" href={`/dealer/${id}`}>
                Cancel
              </a>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default PostReview;
