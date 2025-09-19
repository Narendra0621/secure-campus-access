const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface Student {
  _id: string
  name: string
  roll_no: string
  dob: string
  status: string
  photo_url?: string
  qr_code_url?: string
}

export interface QRResponse {
  qr_code: string
}

class ApiClient {
  private getAuthHeaders(token?: string) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    return headers
  }

  // Admin APIs
  async adminLogin(username: string, password: string): Promise<LoginResponse> {
    const params = new URLSearchParams({
      username,
      password,
    })

    const response = await fetch(`${API_BASE_URL}/admin/login?${params}`, {
      method: "POST",
    })

    if (!response.ok) {
      throw new Error("Login failed")
    }

    return response.json()
  }

  async registerStudents(file: File, token: string) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(`${API_BASE_URL}/admin/register-students`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to register students")
    }

    return response.json()
  }

  async registerSecurity(file: File, token: string) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(`${API_BASE_URL}/admin/register-security`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to register security")
    }

    return response.json()
  }

  // Student APIs
  async studentLogin(roll_no: string, password: string): Promise<LoginResponse> {
    const params = new URLSearchParams({
      roll_no,
      password,
    })

    const response = await fetch(`${API_BASE_URL}/student/login?${params}`, {
      method: "POST",
    })

    if (!response.ok) {
      throw new Error("Login failed")
    }

    return response.json()
  }

  async uploadPhoto(studentId: string, file: File): Promise<any> {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(`${API_BASE_URL}/student/upload-photo/${studentId}`, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to upload photo")
    }

    return response.json()
  }

  async getQRCode(studentId: string, lat: number, lon: number): Promise<QRResponse> {
    const response = await fetch(`${API_BASE_URL}/student/qr/${studentId}?lat=${lat}&lon=${lon}`, {
      method: "GET",
    })

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error("You are outside campus geofence")
      }
      throw new Error("Failed to get QR code")
    }

    return response.json()
  }

  // Security APIs
  async securityLogin(employee_id: string, password: string): Promise<LoginResponse> {
    const params = new URLSearchParams({
      employee_id,
      password,
    })

    const response = await fetch(`${API_BASE_URL}/security/login?${params}`, {
      method: "POST",
    })

    if (!response.ok) {
      throw new Error("Login failed")
    }

    return response.json()
  }

  async scanQR(student_id: string, token: string) {
    const response = await fetch(`${API_BASE_URL}/security/scan-qr`, {
      method: "POST",
      headers: this.getAuthHeaders(token),
      body: JSON.stringify({ student_id }),
    })

    if (!response.ok) {
      throw new Error("Failed to scan QR")
    }

    return response.json()
  }

  // Get all data
  async getAllData() {
    const response = await fetch(`${API_BASE_URL}/all-data`)

    if (!response.ok) {
      throw new Error("Failed to fetch data")
    }

    return response.json()
  }
}

export const apiClient = new ApiClient()
