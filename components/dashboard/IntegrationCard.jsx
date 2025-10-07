'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Settings,
  Database,
  Zap,
  Globe
} from 'lucide-react'
import { useState } from 'react'

const integrationTypes = {
  supabase: { 
    name: 'Supabase', 
    icon: Database, 
    color: 'text-green-600',
    description: 'Database & Auth'
  },
  zoho: { 
    name: 'Zoho CRM', 
    icon: Globe, 
    color: 'text-blue-600',
    description: 'Customer Management'
  },
  realtime: { 
    name: 'Real-time Updates', 
    icon: Zap, 
    color: 'text-purple-600',
    description: 'Live Data Sync'
  }
}

const statusConfig = {
  online: { 
    icon: CheckCircle, 
    color: 'text-green-600', 
    bg: 'bg-green-50',
    badge: 'bg-green-100 text-green-800'
  },
  warning: { 
    icon: AlertTriangle, 
    color: 'text-yellow-600', 
    bg: 'bg-yellow-50',
    badge: 'bg-yellow-100 text-yellow-800'
  },
  offline: { 
    icon: XCircle, 
    color: 'text-red-600', 
    bg: 'bg-red-50',
    badge: 'bg-red-100 text-red-800'
  }
}

export function IntegrationCard() {
  const [integrations, setIntegrations] = useState([
    {
      id: 'supabase',
      type: 'supabase',
      status: 'online',
      lastSync: new Date(Date.now() - 2 * 60000), // 2 minutes ago
      response_time: 45,
      uptime: 99.9
    },
    {
      id: 'zoho',
      type: 'zoho',
      status: 'warning',
      lastSync: new Date(Date.now() - 15 * 60000), // 15 minutes ago
      response_time: 1200,
      uptime: 95.5,
      error: 'Rate limit exceeded'
    },
    {
      id: 'realtime',
      type: 'realtime',
      status: 'online',
      lastSync: new Date(),
      response_time: 12,
      uptime: 99.8
    }
  ])

  const [syncing, setSyncing] = useState({})

  const handleSync = async (integrationId) => {
    setSyncing(prev => ({ ...prev, [integrationId]: true }))
    
    // Simulate sync operation
    setTimeout(() => {
      setIntegrations(prev => prev.map(integration => 
        integration.id === integrationId 
          ? { 
              ...integration, 
              lastSync: new Date(),
              status: 'online',
              error: undefined
            }
          : integration
      ))
      setSyncing(prev => ({ ...prev, [integrationId]: false }))
    }, 2000)
  }

  const formatLastSync = (date) => {
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const seconds = Math.floor((diff % 60000) / 1000)
    
    if (minutes > 0) return `${minutes}m ago`
    return `${seconds}s ago`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Integration Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {integrations.map((integration) => {
          const IntegrationType = integrationTypes[integration.type]
          const StatusIcon = statusConfig[integration.status].icon
          const isLoading = syncing[integration.id]

          return (
            <div 
              key={integration.id}
              className={`p-4 rounded-lg border ${statusConfig[integration.status].bg}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <IntegrationType.icon className={`h-6 w-6 ${IntegrationType.color}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{IntegrationType.name}</h4>
                      <Badge className={statusConfig[integration.status].badge}>
                        {integration.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {IntegrationType.description}
                    </p>
                    
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Last sync: {formatLastSync(integration.lastSync)}</span>
                      <span>Response: {integration.response_time}ms</span>
                      <span>Uptime: {integration.uptime}%</span>
                    </div>
                    
                    {integration.error && (
                      <p className="text-xs text-red-600 mt-1">
                        Error: {integration.error}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <StatusIcon className={`h-5 w-5 ${statusConfig[integration.status].color}`} />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleSync(integration.id)}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
        
        {/* Overall Health Summary */}
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">System Health</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="font-medium text-green-600">All Systems Operational</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}