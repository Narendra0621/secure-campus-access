"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { apiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Upload, QrCode, LogOut, MapPin, AlertTriangle } from "lucide-react"

export default function StudentDashboard() {
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "student") {
      router.push("/student/login")
      return
    }
  }, [user, router])

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser")
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        })
        setLocationError(null)
      },
      (error) => {
        setLocationError("Unable to retrieve your location")
        console.error("Geolocation error:", error)
      },
    )
  }

  const handlePhotoUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!photoFile || !user?.id) return

    setLoading(true)
    try {
      await apiClient.uploadPhoto(user.id, photoFile)
      toast({
        title: "Success",
        description: "Photo uploaded successfully! You can now generate your QR code.",
      })
      setPhotoFile(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload photo",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateQR = async () => {
    if (!user?.id) return

    if (!location) {
      getCurrentLocation()
      return
    }

    setLoading(true)
    try {
      const response = await apiClient.getQRCode(user.id, location.lat, location.lon)
      setQrCode(response.qr_code)
      toast({
        title: "Success",
        description: "QR code generated successfully!",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to generate QR code",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (!user || user.role !== "student") {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Student Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300">Roll No: {user.roll_no}</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Photo Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="w-5 h-5 mr-2 text-green-500" />
                Upload Photo
              </CardTitle>
              <CardDescription>Upload your photo to activate your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePhotoUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="photo">Photo</Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-green-500 hover:bg-green-600"
                  disabled={loading || !photoFile}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Photo
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* QR Code Generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <QrCode className="w-5 h-5 mr-2 text-blue-500" />
                Generate QR Code
              </CardTitle>
              <CardDescription>Generate your campus access QR code (requires campus location)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">{location ? "Location detected" : "Location required"}</span>
              </div>

              {locationError && (
                <div className="flex items-center space-x-2 text-red-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm">{locationError}</span>
                </div>
              )}

              <Button onClick={handleGenerateQR} className="w-full bg-blue-500 hover:bg-blue-600" disabled={loading}>
                <QrCode className="w-4 h-4 mr-2" />
                {location ? "Generate QR Code" : "Get Location & Generate QR"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* QR Code Display */}
        {qrCode && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Your QR Code</CardTitle>
              <CardDescription>Show this QR code to security for campus access</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="bg-white p-4 rounded-lg inline-block">
                <img src={`data:image/png;base64,${qrCode}`} alt="Campus Access QR Code" className="mx-auto" />
              </div>
              <p className="mt-4 text-sm text-gray-600">Roll No: {user.roll_no}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
