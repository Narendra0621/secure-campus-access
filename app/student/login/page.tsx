"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthCard } from "@/components/auth-card"
import { useAuth } from "@/lib/auth"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

export default function StudentLogin() {
  const [rollNo, setRollNo] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { login } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await apiClient.studentLogin(rollNo, password)
      // Decode the JWT to get user info (in a real app, you'd validate this properly)
      const payload = JSON.parse(atob(response.access_token.split(".")[1]))
      login(response.access_token, {
        role: "student",
        roll_no: payload.roll_no,
        id: payload.id,
      })
      toast({
        title: "Login successful",
        description: "Welcome back!",
      })
      router.push("/student/dashboard")
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Invalid credentials. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Student Login" description="Sign in to access your campus QR code">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="rollNo">Roll Number</Label>
          <Input id="rollNo" type="text" value={rollNo} onChange={(e) => setRollNo(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full bg-green-500 hover:bg-green-600" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </AuthCard>
  )
}
