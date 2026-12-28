import React, { useState } from "react";
import "./Register.css";
import Header from "../Header/Header";
import user_icon from "../assets/person.png";
import email_icon from "../assets/email.png";
import password_icon from "../assets/password.png";
import close_icon from "../assets/close.png";

const Register = () => {
  const [userName, setUserName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const gohome = (e) => {
    if (e) e.preventDefault();
    window.location.href = window.location.origin;
  };

  const validateForm = () => {
    if (!userName.trim() || userName.trim().length < 3) {
      return "Username must be at least 3 characters long.";
    }
    if (!firstName.trim()) {
      return "First name is required.";
    }
    if (!lastName.trim()) {
      return "Last name is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    return "";
  };

  const register = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const registerUrl = window.location.origin + "/djangoapp/register";
      const res = await fetch(registerUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName: userName.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password: password,
        }),
      });

      const json = await res.json();
      if (res.ok && json.status === "Authenticated") {
        sessionStorage.setItem("username", json.userName);
        sessionStorage.setItem("firstname", firstName.trim());
        sessionStorage.setItem("lastname", lastName.trim());
        setSuccessMsg(
          `Account created successfully for ${json.userName}. Redirecting to home...`
        );
        setTimeout(() => {
          window.location.href = window.location.origin;
        }, 1200);
      } else if (json.error === "Already Registered") {
        setErrorMsg("An account with this username is already registered.");
      } else {
        setErrorMsg(json.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      setErrorMsg("Unable to connect to the server. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register_page">
      <Header />
      <main className="register_wrapper">
        <section className="register_container" aria-labelledby="register-heading">
          <div className="register_header">
            <div>
              <h1 id="register-heading" className="register_title">
                Create Account
              </h1>
              <p className="register_subtitle">
                Join AutoSphere Dealerships to post verified reviews
              </p>
            </div>
            <a
              href="/"
              onClick={gohome}
              className="close_btn"
              aria-label="Close registration form and return home"
            >
              <img src={close_icon} alt="Close" />
            </a>
          </div>

          {errorMsg && (
            <div className="register_alert register_alert_error" role="alert">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="register_alert register_alert_success" role="status">
              {successMsg}
            </div>
          )}

          <form onSubmit={register} noValidate>
            <div className="inputs">
              <div className="input_group">
                <label htmlFor="username" className="input_label">
                  Username
                </label>
                <div className="input">
                  <img src={user_icon} className="img_icon" alt="" />
                  <input
                    id="username"
                    type="text"
                    name="username"
                    placeholder="Enter username"
                    className="input_field"
                    value={userName}
                    required
                    minLength={3}
                    autoComplete="username"
                    onChange={(e) => setUserName(e.target.value)}
                  />
                </div>
              </div>

              <div className="input_group">
                <label htmlFor="first_name" className="input_label">
                  First Name
                </label>
                <div className="input">
                  <img src={user_icon} className="img_icon" alt="" />
                  <input
                    id="first_name"
                    type="text"
                    name="first_name"
                    placeholder="Enter first name"
                    className="input_field"
                    value={firstName}
                    required
                    autoComplete="given-name"
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
              </div>

              <div className="input_group">
                <label htmlFor="last_name" className="input_label">
                  Last Name
                </label>
                <div className="input">
                  <img src={user_icon} className="img_icon" alt="" />
                  <input
                    id="last_name"
                    type="text"
                    name="last_name"
                    placeholder="Enter last name"
                    className="input_field"
                    value={lastName}
                    required
                    autoComplete="family-name"
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="input_group">
                <label htmlFor="email" className="input_label">
                  Email
                </label>
                <div className="input">
                  <img src={email_icon} className="img_icon" alt="" />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter email address"
                    className="input_field"
                    value={email}
                    required
                    autoComplete="email"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="input_group">
                <label htmlFor="psw" className="input_label">
                  Password
                </label>
                <div className="input">
                  <img src={password_icon} className="img_icon" alt="" />
                  <input
                    id="psw"
                    name="psw"
                    type="password"
                    placeholder="Enter password (min 6 characters)"
                    className="input_field"
                    value={password}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="submit_panel">
              <button
                className="submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Registering..." : "Register"}
              </button>
              <p className="register_footer_text">
                Already have an account? <a href="/login">Sign in here</a>
              </p>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default Register;
