/**
 * Login form component.
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Input from "../common/Input";
import Button from "../common/Button";
import Card, { CardBody } from "../common/Card";
import { LogIn } from "lucide-react";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login, googleLogin } = useAuth();
  const { error: showError } = useToast();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  const handleGoogleResponse = useCallback(async (response) => {
    try {
      await googleLogin(response.credential);
      navigate("/");
    } catch (error) {
      showError(error.message || "Google login failed");
    }
  }, [googleLogin, navigate, showError]);

  useEffect(() => {
    if (window.google && googleBtnRef.current) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        width: googleBtnRef.current.offsetWidth,
        text: "continue_with",
      });
    }
  }, [handleGoogleResponse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (error) {
      showError(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardBody className="p-8">
        <h1 className="text-2xl font-bold text-text-primary mb-2">
          Welcome back
        </h1>
        <p className="text-text-secondary mb-6">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            <LogIn className="w-4 h-4" />
            Sign in
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-background-secondary text-text-secondary">or</span>
          </div>
        </div>

        <div ref={googleBtnRef} className="w-full flex justify-center"></div>

        <div className="mt-6 text-center">
          <p className="text-text-secondary text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-white hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
