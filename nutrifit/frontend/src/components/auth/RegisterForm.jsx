/**
 * Registration form component.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import Input from '../common/Input'
import Button from '../common/Button'
import Card, { CardBody } from '../common/Card'
import { UserPlus } from 'lucide-react'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

function RegisterForm() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { register, googleLogin } = useAuth()
  const { error: showError, success: showSuccess } = useToast()
  const navigate = useNavigate()
  const googleBtnRef = useRef(null)

  const handleGoogleResponse = useCallback(async (response) => {
    try {
      await googleLogin(response.credential)
      showSuccess('Account created successfully!')
      navigate('/')
    } catch (error) {
      showError(error.message || 'Google sign-up failed')
    }
  }, [googleLogin, navigate, showError, showSuccess])

  useEffect(() => {
    if (window.google && googleBtnRef.current) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      })
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'filled_black',
        size: 'large',
        width: googleBtnRef.current.offsetWidth,
        text: 'signup_with',
      })
    }
  }, [handleGoogleResponse])

  const validate = () => {
    const newErrors = {}

    if (username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
    }

    if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validate()) return

    setIsLoading(true)

    try {
      await register(username, email, password)
      showSuccess('Account created successfully!')
      navigate('/')
    } catch (error) {
      showError(error.message || 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardBody className="p-8">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Create account</h1>
        <p className="text-text-secondary mb-6">Get personalized diet recommendations</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="johndoe"
            error={errors.username}
            required
          />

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
            error={errors.password}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            error={errors.confirmPassword}
            required
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={isLoading}
          >
            <UserPlus className="w-4 h-4" />
            Create account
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
            Already have an account?{' '}
            <Link to="/login" className="text-white hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </CardBody>
    </Card>
  )
}

export default RegisterForm
