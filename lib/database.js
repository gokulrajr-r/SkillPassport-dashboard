import { supabaseAdmin } from './supabase'

// Mock data generators
export const generateMockData = () => {
  const states = ['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Gujarat', 'Rajasthan']
  const districts = {
    'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore'],
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    'Delhi': ['North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Trichy'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota']
  }

  const universities = []
  const students = []
  const passports = []

  // Generate universities
  for (let i = 1; i <= 50; i++) {
    const state = states[Math.floor(Math.random() * states.length)]
    const district = districts[state][Math.floor(Math.random() * districts[state].length)]
    
    universities.push({
      id: `uni-${i}`,
      name: `University ${i}`,
      type: ['Government', 'Private', 'Deemed'][Math.floor(Math.random() * 3)],
      state,
      district,
      is_active: Math.random() > 0.1
    })
  }

  // Generate students
  for (let i = 1; i <= 5000; i++) {
    const uni = universities[Math.floor(Math.random() * universities.length)]
    students.push({
      id: `student-${i}`,
      user_id: `user-${i}`,
      university_id: uni.id,
      profile: {
        name: `Student ${i}`,
        email: `student${i}@example.com`,
        phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        course: ['B.Tech', 'B.Sc', 'B.Com', 'M.Tech', 'M.Sc', 'MBA'][Math.floor(Math.random() * 6)],
        year: Math.floor(Math.random() * 4) + 1
      },
      created_at: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
    })
  }

  // Generate skill passports
  students.forEach((student, index) => {
    if (Math.random() > 0.3) { // 70% students have passports
      passports.push({
        id: `passport-${index + 1}`,
        student_id: student.id,
        status: ['draft', 'submitted', 'verified', 'approved'][Math.floor(Math.random() * 4)],
        ai_verification: Math.random() > 0.2, // 80% have AI verification
        nsqf_level: Math.floor(Math.random() * 10) + 1,
        skills: ['JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Machine Learning']
          .sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4) + 2),
        created_at: student.created_at
      })
    }
  })

  return { universities, students, passports }
}

// Database operations
export async function getMetrics() {
  try {
    // Try to get from metrics_snapshots first
    const { data: snapshot, error: snapshotError } = await supabaseAdmin
      .from('metrics_snapshots')
      .select('*')
      .order('snapshot_date', { ascending: false })
      .limit(1)
      .single()

    if (!snapshotError && snapshot) {
      return snapshot
    }

    // Fallback to calculating live metrics or mock data
    return {
      active_universities: 45,
      registered_students: 4235,
      verified_passports: 2890,
      pending_verifications: 345,
      ai_verified_percent: 78.5,
      employability_index: 85.2,
      total_recruiters: 156,
      active_recruiters: 134,
      snapshot_date: new Date().toISOString()
    }
  } catch (error) {
    console.error('Error fetching metrics:', error)
    // Return mock data as fallback
    return {
      active_universities: 45,
      registered_students: 4235,
      verified_passports: 2890,
      pending_verifications: 345,
      ai_verified_percent: 78.5,
      employability_index: 85.2,
      total_recruiters: 156,
      active_recruiters: 134,
      snapshot_date: new Date().toISOString()
    }
  }
}

export async function getRecentVerifications(limit = 10) {
  try {
    const { data, error } = await supabaseAdmin
      .from('verifications')
      .select(`
        *,
        performed_by:users!inner(email, profile),
        skill_passports!inner(
          id,
          students!inner(profile)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching verifications:', error)
    // Return mock data
    return Array.from({ length: limit }, (_, i) => ({
      id: `ver-${i + 1}`,
      action: ['verify', 'approve', 'reject'][Math.floor(Math.random() * 3)],
      target_table: 'skill_passports',
      target_id: `passport-${i + 1}`,
      note: 'Automated verification completed',
      created_at: new Date(Date.now() - i * 3600000).toISOString(),
      performed_by: {
        email: `admin${(i % 3) + 1}@rareminds.com`,
        profile: { name: `Admin ${(i % 3) + 1}` }
      },
      skill_passports: {
        students: {
          profile: { name: `Student ${i + 1}` }
        }
      }
    }))
  }
}

export async function getStateWiseData() {
  // Mock state-wise data for heatmap
  const states = [
    { name: 'Karnataka', code: 'KA', students: 1250, universities: 12, verification_rate: 85 },
    { name: 'Maharashtra', code: 'MH', students: 980, universities: 8, verification_rate: 78 },
    { name: 'Delhi', code: 'DL', students: 756, universities: 6, verification_rate: 92 },
    { name: 'Tamil Nadu', code: 'TN', students: 890, universities: 9, verification_rate: 81 },
    { name: 'Gujarat', code: 'GJ', students: 654, universities: 7, verification_rate: 76 },
    { name: 'Rajasthan', code: 'RJ', students: 523, universities: 5, verification_rate: 73 }
  ]
  
  return states
}