import React from "react";
import { Link } from "react-router-dom";

export const Login = () => {
  return (
    <div>
      <h1>Login</h1>
      <p>Welcome to the login page</p>
      <Link to="/register">Don't have an account? Register here</Link>
    </div>
  );
};
