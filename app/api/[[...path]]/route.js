import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getUserWithRole, createAuditLog, ROLES } from '@/lib/auth'
import { getMetrics, getRecentVerifications, getStateWiseData } from '@/lib/database'

// CORS headers for API responses
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.CORS_ORIGINS || '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

// Handle preflight requests
export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders })
}

// API Routes Handler
export async function GET(request) {
  try {
    const { pathname, searchParams } = new URL(request.url)
    let path = pathname.replace('/api/', '').replace('/api', '')

    // Add CORS headers to response
    const response = { headers: corsHeaders }

    switch (path) {
      case '':
        return NextResponse.json({ 
          message: 'Rareminds Super Admin Dashboard API',
          version: '1.0.0',
          endpoints: [
            '/api/admin/metrics',
            '/api/admin/verifications',
            '/api/admin/states',
            '/api/admin/export',
            '/api/auth/session'
          ]
        }, response)

      case 'admin/metrics':
        const metrics = await getMetrics()
        return NextResponse.json(metrics, response)

      case 'admin/verifications':
        const limit = parseInt(searchParams.get('limit')) || 10
        const verifications = await getRecentVerifications(limit)
        return NextResponse.json(verifications, response)

      case 'admin/states':
        const stateData = await getStateWiseData()
        return NextResponse.json(stateData, response)

      case 'admin/users':
        // Mock user data for now
        const users = Array.from({ length: 20 }, (_, i) => ({
          id: `user-${i + 1}`,
          email: `user${i + 1}@example.com`,
          role: ['super_admin', 'admin', 'manager'][i % 3],
          name: `User ${i + 1}`,
          organization: `Organization ${Math.floor(i / 3) + 1}`,
          status: Math.random() > 0.1 ? 'active' : 'inactive',
          last_login: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
        }))
        return NextResponse.json(users, response)

      case 'admin/students':
        // Mock student data
        const students = Array.from({ length: 50 }, (_, i) => ({
          id: `student-${i + 1}`,
          name: `Student ${i + 1}`,
          email: `student${i + 1}@university.edu`,
          university: `University ${Math.floor(i / 10) + 1}`,
          course: ['B.Tech', 'B.Sc', 'M.Tech', 'MBA', 'B.Com'][i % 5],
          year: Math.floor(Math.random() * 4) + 1,
          passport_status: ['verified', 'pending', 'draft', 'rejected'][i % 4],
          ai_verified: Math.random() > 0.3,
          skills: ['JavaScript', 'Python', 'React', 'Node.js'].slice(0, Math.floor(Math.random() * 4) + 1),
          created_at: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString()
        }))
        return NextResponse.json(students, response)

      case 'admin/export':
        const type = searchParams.get('type') || 'csv'
        const table = searchParams.get('table') || 'students'
        
        // Mock export data
        const exportData = {
          filename: `${table}_export_${new Date().toISOString().split('T')[0]}.${type}`,
          url: `/exports/${table}_export.${type}`,
          generated_at: new Date().toISOString(),
          records: Math.floor(Math.random() * 1000) + 100
        }
        
        return NextResponse.json(exportData, response)

      case 'auth/session':
        // Mock session data - in real app this would validate JWT
        const mockUser = {
          id: 'user-123',
          email: 'admin@rareminds.com',
          role: 'super_admin',
          name: 'Super Admin',
          organization: 'Rareminds HQ',
          permissions: ['read', 'write', 'delete', 'admin']
        }
        return NextResponse.json(mockUser, response)

      case 'admin/analytics':
        // Mock analytics data for charts
        const chartData = {
          employability_trend: Array.from({ length: 12 }, (_, i) => ({
            month: new Date(2024, i, 1).toLocaleDateString('en-US', { month: 'short' }),
            value: Math.floor(Math.random() * 20) + 70
          })),
          verification_stats: [
            { name: 'Verified', value: 2890, color: '#10B981' },
            { name: 'Pending', value: 345, color: '#F59E0B' },
            { name: 'Rejected', value: 156, color: '#EF4444' },
            { name: 'Draft', value: 892, color: '#6B7280' }
          ],
          ai_verification_trend: Array.from({ length: 7 }, (_, i) => ({
            day: new Date(Date.now() - (6-i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
            percentage: Math.floor(Math.random() * 15) + 75
          }))
        }
        return NextResponse.json(chartData, response)

      default:
        return NextResponse.json(
          { error: 'Endpoint not found' }, 
          { status: 404, headers: corsHeaders }
        )
    }
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function POST(request) {
  try {
    const { pathname } = new URL(request.url)
    const path = pathname.replace('/api/', '')
    const body = await request.json()

    const response = { headers: corsHeaders }

    switch (path) {
      case 'admin/verify':
        const { targetId, targetTable, action, note } = body
        
        // Mock verification process
        const verification = {
          id: `ver-${Date.now()}`,
          target_id: targetId,
          target_table: targetTable,
          action,
          note,
          performed_by: 'user-123', // Mock user ID
          created_at: new Date().toISOString(),
          status: 'completed'
        }

        // Log audit trail
        await createAuditLog('user-123', action, `${targetTable}:${targetId}`, { note })

        return NextResponse.json(verification, response)

      case 'admin/suspend-user':
        const { userId, reason } = body
        
        // Mock user suspension
        const suspension = {
          id: `susp-${Date.now()}`,
          user_id: userId,
          reason,
          suspended_by: 'user-123',
          suspended_at: new Date().toISOString(),
          status: 'active'
        }

        await createAuditLog('user-123', 'suspend_user', `users:${userId}`, { reason })

        return NextResponse.json(suspension, response)

      case 'admin/integrations/zoho/sync':
        // Mock Zoho sync
        const syncResult = {
          id: `sync-${Date.now()}`,
          type: 'zoho_crm',
          status: 'completed',
          records_synced: Math.floor(Math.random() * 100) + 50,
          started_at: new Date(Date.now() - 30000).toISOString(),
          completed_at: new Date().toISOString(),
          errors: []
        }

        return NextResponse.json(syncResult, response)

      case 'auth/login':
        const { email, password } = body
        
        // Mock authentication - in real app, use Supabase Auth
        if (email && password) {
          const mockSession = {
            user: {
              id: 'user-123',
              email,
              role: 'super_admin',
              name: email.split('@')[0],
              organization: 'Rareminds'
            },
            access_token: 'mock-jwt-token',
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          }
          return NextResponse.json(mockSession, response)
        }

        return NextResponse.json(
          { error: 'Invalid credentials' }, 
          { status: 401, headers: corsHeaders }
        )

      default:
        return NextResponse.json(
          { error: 'Endpoint not found' }, 
          { status: 404, headers: corsHeaders }
        )
    }
  } catch (error) {
    console.error('POST API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function PUT(request) {
  try {
    const { pathname } = new URL(request.url)
    const path = pathname.replace('/api/', '')
    const body = await request.json()

    const response = { headers: corsHeaders }

    switch (path) {
      case 'admin/users':
        const { userId, updates } = body
        
        // Mock user update
        const updatedUser = {
          id: userId,
          ...updates,
          updated_at: new Date().toISOString()
        }

        await createAuditLog('user-123', 'update_user', `users:${userId}`, updates)

        return NextResponse.json(updatedUser, response)

      default:
        return NextResponse.json(
          { error: 'Endpoint not found' }, 
          { status: 404, headers: corsHeaders }
        )
    }
  } catch (error) {
    console.error('PUT API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function DELETE(request) {
  try {
    const { pathname, searchParams } = new URL(request.url)
    const path = pathname.replace('/api/', '')
    const id = searchParams.get('id')

    const response = { headers: corsHeaders }

    switch (path) {
      case 'admin/users':
        // Mock user deletion
        await createAuditLog('user-123', 'delete_user', `users:${id}`, {})
        
        return NextResponse.json(
          { message: 'User deleted successfully', id }, 
          response
        )

      default:
        return NextResponse.json(
          { error: 'Endpoint not found' }, 
          { status: 404, headers: corsHeaders }
        )
    }
  } catch (error) {
    console.error('DELETE API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}