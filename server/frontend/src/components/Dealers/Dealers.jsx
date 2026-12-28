import React, { useState, useEffect } from 'react';
import "./Dealers.css";
import "../assets/style.css";
import Header from '../Header/Header';
import review_icon from "../assets/reviewicon.png";

const Dealers = () => {
  const [dealersList, setDealersList] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState("All");

  const dealerUrl = "/djangoapp/get_dealers";

  const filterDealers = async (state) => {
    setSelectedState(state);
    const targetUrl =
      state === "All" ? dealerUrl : `/djangoapp/get_dealers/${encodeURIComponent(state)}`;
    const res = await fetch(targetUrl, {
      method: "GET",
    });
    const retobj = await res.json();
    if (retobj.status === 200) {
      setDealersList(Array.from(retobj.dealers));
    }
  };

  useEffect(() => {
    const getDealers = async () => {
      const res = await fetch(dealerUrl, {
        method: "GET",
      });
      const retobj = await res.json();
      if (retobj.status === 200) {
        const allDealers = Array.from(retobj.dealers);
        const uniqueStates = Array.from(
          new Set(allDealers.map((dealer) => dealer.state))
        ).sort();
        setStates(uniqueStates);
        setDealersList(allDealers);
      }
    };
    getDealers();
  }, []);

  const isLoggedIn = sessionStorage.getItem("username") !== null &&
    sessionStorage.getItem("username") !== "";

  return (
    <div>
      <Header />
      <main className="dealers_container">
        <div className="dealers_header">
          <div>
            <h1 className="dealers_title">Car Dealerships</h1>
            <p className="dealers_subtitle">
              {selectedState === "All"
                ? "Browse our nationwide dealership network or filter by state."
                : `Showing dealerships located in ${selectedState}.`}
            </p>
          </div>
          <span className="dealers_badge">
            {dealersList.length} {dealersList.length === 1 ? "Dealership" : "Dealerships"}
          </span>
        </div>

        <div className="dealers_card">
          <table className="dealers_table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Dealer Name</th>
                <th>City</th>
                <th>Address</th>
                <th>Zip</th>
                <th>
                  <select
                    name="state"
                    id="state"
                    className="state_select"
                    value={selectedState}
                    aria-label="Filter dealerships by state"
                    onChange={(e) => filterDealers(e.target.value)}
                  >
                    <option value="All">All States</option>
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </th>
                {isLoggedIn && <th>Review Dealer</th>}
              </tr>
            </thead>
            <tbody>
              {dealersList.map((dealer) => (
                <tr key={dealer.id}>
                  <td>{dealer.id}</td>
                  <td>
                    <a className="dealer_link" href={`/dealer/${dealer.id}`}>
                      {dealer.full_name}
                    </a>
                  </td>
                  <td>{dealer.city}</td>
                  <td>{dealer.address}</td>
                  <td>{dealer.zip}</td>
                  <td>
                    <span className="state_pill">{dealer.state}</span>
                  </td>
                  {isLoggedIn && (
                    <td>
                      <a
                        className="review_action_link"
                        href={`/postreview/${dealer.id}`}
                        title={`Post a review for ${dealer.full_name}`}
                      >
                        <img
                          src={review_icon}
                          className="review_icon"
                          alt="Post Review"
                        />
                        <span>Review Dealer</span>
                      </a>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default Dealers;
