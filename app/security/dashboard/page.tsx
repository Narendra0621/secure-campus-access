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
import { Scan, LogOut, CheckCircle } from "lucide-react"

export default function SecurityDashboard() {
  const [studentId, setStudentId] = useState("")
  const [loading, setLoading] = useState(false)
  const [scannedStudent, setScannedStudent] = useState<any>(null)
  const { user, token, logout } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "security") {
      router.push("/security/login")
      return
    }
  }, [user, router])

  const handleScanQR = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId || !token) return

    setLoading(true)
    try {
      // Extract student ID from QR code JSON
      let actualStudentId = studentId
      try {
        const qrData = JSON.parse(studentId)
        if (qrData.sid) {
          actualStudentId = qrData.sid
        }
      } catch {
        // If it's not JSON, use as is
      }

      const result = await apiClient.scanQR(actualStudentId, token)

      // In a real implementation, you'd get student details from the scan
      // For now, we'll show a success message
      setScannedStudent({
        id: actualStudentId,
        message: result.message,
      })

      toast({
        title: "Access Granted",
        description: result.message,
      })
      setStudentId("")
    } catch (error: any) {
      toast({
        title: "Access Denied",
        description: error.message || "Failed to verify student",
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

  if (!user || user.role !== "security") {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Security Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300">Welcome, {user.name}</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* QR Scanner */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Scan className="w-5 h-5 mr-2 text-red-500" />
                Scan QR Code
              </CardTitle>
              <CardDescription>Enter or scan student QR code to verify access</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleScanQR} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student QR Code / ID</Label>
                  <Input
                    id="studentId"
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="Scan QR code or enter student ID"
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-red-500 hover:bg-red-600" disabled={loading || !studentId}>
                  <Scan className="w-4 h-4 mr-2" />
                  {loading ? "Verifying..." : "Verify Access"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Verification Result */}
          <Card>
            <CardHeader>
              <CardTitle>Verification Status</CardTitle>
              <CardDescription>Latest scan result will appear here</CardDescription>
            </CardHeader>
            <CardContent>
              {scannedStudent ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">Access Granted</span>
                  </div>
                  <div className="space-y-2">
                    <p>
                      <strong>Student ID:</strong> {scannedStudent.id}
                    </p>
                    <p>
                      <strong>Status:</strong> {scannedStudent.message}
                    </p>
                    <p>
                      <strong>Time:</strong> {new Date().toLocaleString()}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Scan className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No scans yet</p>
                  <p className="text-sm">Scan a student QR code to see verification details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>1. Ask the student to show their QR code</p>
              <p>2. Scan or manually enter the QR code data</p>
              <p>3. Verify the student's identity matches their photo</p>
              <p>4. Grant or deny access based on verification</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
