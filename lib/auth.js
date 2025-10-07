import { supabaseAdmin } from './supabase'

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager'
}

export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: ['read', 'write', 'delete', 'admin'],
  [ROLES.ADMIN]: ['read', 'write'],
  [ROLES.MANAGER]: ['read']
}

export async function getUserWithRole(userId) {
  try {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        *,
        organizations (*)
      `)
      .eq('id', userId)
      .single()

    if (error) throw error
    return user
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

export function hasPermission(userRole, requiredPermission) {
  const permissions = ROLE_PERMISSIONS[userRole] || []
  return permissions.includes(requiredPermission)
}

export function checkRoleAccess(userRole, requiredRoles) {
  if (!Array.isArray(requiredRoles)) {
    requiredRoles = [requiredRoles]
  }
  return requiredRoles.includes(userRole)
}

export async function createAuditLog(actorId, action, target, payload = {}, ip = null) {
  try {
    const { error } = await supabaseAdmin
      .from('audit_logs')
      .insert({
        actor_id: actorId,
        action,
        target,
        payload,
        ip_address: ip
      })

    if (error) throw error
  } catch (error) {
    console.error('Error creating audit log:', error)
  }
}