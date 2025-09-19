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
import { Upload, Users, Shield, LogOut } from "lucide-react"

export default function AdminDashboard() {
  const [studentFile, setStudentFile] = useState<File | null>(null)
  const [securityFile, setSecurityFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [allData, setAllData] = useState<any>(null)
  const { user, token, logout } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/admin/login")
      return
    }
    fetchAllData()
  }, [user, router])

  const fetchAllData = async () => {
    try {
      const data = await apiClient.getAllData()
      setAllData(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch data",
        variant: "destructive",
      })
    }
  }

  const handleStudentUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentFile || !token) return

    setLoading(true)
    try {
      const result = await apiClient.registerStudents(studentFile, token)
      toast({
        title: "Success",
        description: `${result.credentials.length} students registered successfully`,
      })
      setStudentFile(null)
      fetchAllData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register students",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSecurityUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!securityFile || !token) return

    setLoading(true)
    try {
      const result = await apiClient.registerSecurity(securityFile, token)
      toast({
        title: "Success",
        description: `${result.credentials.length} security staff registered successfully`,
      })
      setSecurityFile(null)
      fetchAllData()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register security staff",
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

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Register Students */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-green-500" />
                Register Students
              </CardTitle>
              <CardDescription>Upload CSV file with student data (student_id, name, dob)</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStudentUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-file">CSV File</Label>
                  <Input
                    id="student-file"
                    type="file"
                    accept=".csv"
                    onChange={(e) => setStudentFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-green-500 hover:bg-green-600"
                  disabled={loading || !studentFile}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Register Students
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Register Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2 text-red-500" />
                Register Security
              </CardTitle>
              <CardDescription>Upload CSV file with security data (emp_id, name)</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSecurityUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="security-file">CSV File</Label>
                  <Input
                    id="security-file"
                    type="file"
                    accept=".csv"
                    onChange={(e) => setSecurityFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-red-500 hover:bg-red-600"
                  disabled={loading || !securityFile}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Register Security
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Data Overview */}
        {allData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Students</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">{allData.students?.length || 0}</p>
                <p className="text-sm text-gray-500">Registered students</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Staff</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-600">{allData.security?.length || 0}</p>
                <p className="text-sm text-gray-500">Security personnel</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-600">{allData.users?.length || 0}</p>
                <p className="text-sm text-gray-500">All system users</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
