import React from 'react';
import "../assets/style.css";
import "../assets/bootstrap.min.css";

const Header = () => {
  const logout = async (e) => {
    e.preventDefault();
    const logoutUrl = window.location.origin + "/djangoapp/logout";
    const res = await fetch(logoutUrl, {
      method: "GET",
    });

    const json = await res.json();
    if (json) {
      const username = sessionStorage.getItem('username');
      sessionStorage.removeItem('username');
      sessionStorage.removeItem('firstname');
      sessionStorage.removeItem('lastname');
      alert("Logging out " + (username || "user") + "...");
      window.location.href = window.location.origin;
    } else {
      alert("The user could not be logged out.");
    }
  };

  const currUser = sessionStorage.getItem('username');
  let homePageItems = (
    <div className="input_panel">
      <a className="nav_item" href="/login">Login</a>
      <a className="nav_item" href="/register">Register</a>
    </div>
  );

  if (currUser !== null && currUser !== "") {
    homePageItems = (
      <div className="input_panel">
        <span className="username">{currUser}</span>
        <a className="nav_item" href="/djangoapp/logout" onClick={logout}>Logout</a>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark site-navbar">
        <div className="container-fluid">
          <a className="navbar-brand" href="/">
            <span className="brand-dot"></span>
            AutoSphere Dealerships
          </a>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarText"
            aria-controls="navbarText"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarText">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link" href="/">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/dealers">Dealerships</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/about">About Us</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/contact">Contact Us</a>
              </li>
            </ul>
            <div className="loginlink" id="loginlogout">
              {homePageItems}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
