'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  FileCheck, 
  TrendingUp,
  Building2,
  UserCheck,
  Clock,
  Download,
  Settings,
  Bell,
  Search,
  Filter,
  MoreVertical
} from 'lucide-react'

// Import our custom dashboard components
import { KPICard } from '@/components/dashboard/KPICard'
import { ChartCard } from '@/components/dashboard/ChartCard'
import { MapCard } from '@/components/dashboard/MapCard'
import { DataTable, StatusBadge } from '@/components/dashboard/DataTable'
import { AlertFeed } from '@/components/dashboard/AlertFeed'
import { IntegrationCard } from '@/components/dashboard/IntegrationCard'

export default function SuperAdminDashboard() {
  const [metrics, setMetrics] = useState(null)
  const [verifications, setVerifications] = useState([])
  const [stateData, setStateData] = useState([])
  const [chartData, setChartData] = useState(null)
  const [users, setUsers] = useState([])
  const [students, setStudents] = useState([])
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        const [metricsRes, verificationsRes, statesRes, analyticsRes, usersRes, studentsRes] = await Promise.all([
          fetch('/api/admin/metrics'),
          fetch('/api/admin/verifications?limit=10'),
          fetch('/api/admin/states'),
          fetch('/api/admin/analytics'),
          fetch('/api/admin/users'),
          fetch('/api/admin/students')
        ])

        const [metricsData, verificationsData, statesData, analyticsData, usersData, studentsData] = await Promise.all([
          metricsRes.json(),
          verificationsRes.json(),
          statesRes.json(),
          analyticsRes.json(),
          usersRes.json(),
          studentsRes.json()
        ])

        setMetrics(metricsData)
        setVerifications(verificationsData)
        setStateData(statesData)
        setChartData(analyticsData)
        setUsers(usersData)
        setStudents(studentsData)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Table columns for verifications
  const verificationColumns = [
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <StatusBadge status={row.getValue('action')} />
      )
    },
    {
      accessorKey: 'performed_by.email',
      header: 'Performed By',
    },
    {
      accessorKey: 'skill_passports.students.profile.name',
      header: 'Student',
    },
    {
      accessorKey: 'note',
      header: 'Note',
    },
    {
      accessorKey: 'created_at',
      header: 'Date',
      cell: ({ row }) => new Date(row.getValue('created_at')).toLocaleDateString()
    }
  ]

  // Table columns for users
  const userColumns = [
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <StatusBadge status={row.getValue('role')} />
      )
    },
    {
      accessorKey: 'organization',
      header: 'Organization',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <StatusBadge status={row.getValue('status')} />
      )
    },
    {
      accessorKey: 'last_login',
      header: 'Last Login',
      cell: ({ row }) => new Date(row.getValue('last_login')).toLocaleDateString()
    }
  ]

  // Table columns for students
  const studentColumns = [
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'university',
      header: 'University',
    },
    {
      accessorKey: 'course',
      header: 'Course',
    },
    {
      accessorKey: 'passport_status',
      header: 'Passport Status',
      cell: ({ row }) => (
        <StatusBadge status={row.getValue('passport_status')} />
      )
    },
    {
      accessorKey: 'ai_verified',
      header: 'AI Verified',
      cell: ({ row }) => (
        <StatusBadge status={row.getValue('ai_verified') ? 'verified' : 'pending'} />
      )
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <LayoutDashboard className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Rareminds Super Admin</h1>
                <p className="text-sm text-muted-foreground">Skill Verification Management Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-xs font-semibold text-primary-foreground">SA</span>
                </div>
                <div className="text-sm">
                  <div className="font-medium">Super Admin</div>
                  <div className="text-muted-foreground">admin@rareminds.com</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="dashboard">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="students">
              <GraduationCap className="h-4 w-4 mr-2" />
              Students
            </TabsTrigger>
            <TabsTrigger value="verifications">
              <FileCheck className="h-4 w-4 mr-2" />
              Verifications
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <TrendingUp className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="integrations">
              <Settings className="h-4 w-4 mr-2" />
              Integrations
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard
                title="Active Universities"
                value={metrics?.active_universities}
                change={5.2}
                changeType="increase"
                icon={Building2}
                description="Registered institutions"
              />
              <KPICard
                title="Registered Students"
                value={metrics?.registered_students}
                change={12.8}
                changeType="increase"
                icon={Users}
                description="Total student accounts"
              />
              <KPICard
                title="Verified Passports"
                value={metrics?.verified_passports}
                change={8.4}
                changeType="increase"
                icon={FileCheck}
                description="Successfully verified"
              />
              <KPICard
                title="AI Verification Rate"
                value={metrics?.ai_verified_percent}
                suffix="%"
                change={2.1}
                changeType="increase"
                icon={UserCheck}
                description="Automated verifications"
              />
            </div>

            {/* Charts and Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {chartData && (
                  <ChartCard
                    title="Employability Index Trend"
                    description="Monthly employability scores across all universities"
                    type="area"
                    data={chartData.employability_trend}
                    dataKey="value"
                    xAxisKey="month"
                    height={300}
                  />
                )}
              </div>
              <div>
                {chartData && (
                  <ChartCard
                    title="Verification Status"
                    description="Current passport status distribution"
                    type="pie"
                    data={chartData.verification_stats}
                    dataKey="value"
                    height={300}
                  />
                )}
              </div>
            </div>

            {/* Map and Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MapCard
                title="State-wise Distribution"
                description="Student and university distribution across India"
                data={stateData}
              />
              <AlertFeed />
            </div>

            {/* Recent Verifications */}
            <DataTable
              title="Recent Verifications"
              data={verifications}
              columns={verificationColumns}
              searchPlaceholder="Search verifications..."
            />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">User Management</h2>
                <p className="text-muted-foreground">Manage admin users and their permissions</p>
              </div>
              <Button>Add User</Button>
            </div>
            <DataTable
              title="Admin Users"
              data={users}
              columns={userColumns}
              searchPlaceholder="Search users..."
            />
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Student Management</h2>
                <p className="text-muted-foreground">View and manage student accounts and skill passports</p>
              </div>
              <Button>Export Students</Button>
            </div>
            <DataTable
              title="Student Records"
              data={students}
              columns={studentColumns}
              searchPlaceholder="Search students..."
            />
          </TabsContent>

          {/* Verifications Tab */}
          <TabsContent value="verifications" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Verification Center</h2>
                <p className="text-muted-foreground">Monitor and manage skill passport verifications</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Auto Verify</Button>
                <Button>Manual Review</Button>
              </div>
            </div>
            <DataTable
              title="All Verifications"
              data={verifications}
              columns={verificationColumns}
              searchPlaceholder="Search verifications..."
            />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Analytics & Reports</h2>
              <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {chartData && (
                <>
                  <ChartCard
                    title="AI Verification Trend"
                    description="AI verification percentage over the last 7 days"
                    type="line"
                    data={chartData.ai_verification_trend}
                    dataKey="percentage"
                    xAxisKey="day"
                    height={300}
                  />
                  <ChartCard
                    title="Monthly Growth"
                    description="Student registration and verification growth"
                    type="bar"
                    data={chartData.employability_trend}
                    dataKey="value"
                    xAxisKey="month"
                    height={300}
                  />
                </>
              )}
            </div>
          </TabsContent>

          {/* Integrations Tab */}
          <TabsContent value="integrations" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">System Integrations</h2>
              <p className="text-muted-foreground">Monitor and manage external service integrations</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <IntegrationCard />
              <Card>
                <CardHeader>
                  <CardTitle>Integration Logs</CardTitle>
                  <CardDescription>Recent integration activities and status updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">Supabase Sync</div>
                          <div className="text-sm text-muted-foreground">
                            Synchronized {Math.floor(Math.random() * 100)} records
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {Math.floor(Math.random() * 30)} min ago
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}