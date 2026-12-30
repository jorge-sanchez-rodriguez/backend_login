import React from "react";
import { Link } from "react-router-dom";

export const Register = () => {
  return (
    <div>
      <h1>Register</h1>
      <p>Welcome to the register page</p>
      <Link to="/">Already have an account? Login here</Link>
    </div>
  );
};
