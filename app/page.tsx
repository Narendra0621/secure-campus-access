"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Users, UserCheck } from "lucide-react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  const roles = [
    {
      title: "Student",
      description: "Access your QR code and manage your campus entry",
      icon: Users,
      color: "bg-green-500 hover:bg-green-600",
      path: "/student/login",
    },
    {
      title: "Security",
      description: "Scan QR codes and verify student access",
      icon: Shield,
      color: "bg-red-500 hover:bg-red-600",
      path: "/security/login",
    },
    {
      title: "Admin",
      description: "Register students and manage the system",
      icon: UserCheck,
      color: "bg-blue-500 hover:bg-blue-600",
      path: "/admin/login",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Campus Secure Access</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Blockchain-backed secure student campus access using QR codes and geofencing technology
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {roles.map((role) => {
            const IconComponent = role.icon
            return (
              <Card key={role.title} className="transition-all duration-200 hover:scale-105 hover:shadow-lg">
                <CardHeader className="text-center">
                  <div
                    className={`w-16 h-16 rounded-full ${role.color} flex items-center justify-center mx-auto mb-4 transition-colors duration-200`}
                  >
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{role.title}</CardTitle>
                  <CardDescription className="text-sm">{role.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => router.push(role.path)}
                    className={`w-full ${role.color} text-white transition-colors duration-200`}
                  >
                    Continue as {role.title}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-gray-500 dark:text-gray-400">Powered by Blockchain + Geofencing</p>
        </div>
      </div>
    </div>
  )
}
