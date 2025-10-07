'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const alertTypes = {
  success: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  warning: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  error: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
  info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50' }
}

// Mock real-time alerts
const generateMockAlerts = () => [
  {
    id: 1,
    type: 'success',
    title: 'Verification Completed',
    message: '25 new skill passports have been verified automatically',
    timestamp: new Date(Date.now() - 5 * 60000), // 5 minutes ago
    read: false
  },
  {
    id: 2,
    type: 'warning',
    title: 'High Pending Queue',
    message: 'Verification queue has 150+ pending items',
    timestamp: new Date(Date.now() - 15 * 60000), // 15 minutes ago
    read: false
  },
  {
    id: 3,
    type: 'info',
    title: 'New University Registered',
    message: 'ABC University has joined the platform',
    timestamp: new Date(Date.now() - 30 * 60000), // 30 minutes ago
    read: true
  },
  {
    id: 4,
    type: 'error',
    title: 'Zoho Sync Failed',
    message: 'Unable to sync data with Zoho CRM',
    timestamp: new Date(Date.now() - 45 * 60000), // 45 minutes ago
    read: false
  },
  {
    id: 5,
    type: 'success',
    title: 'Backup Completed',
    message: 'Daily database backup completed successfully',
    timestamp: new Date(Date.now() - 60 * 60000), // 1 hour ago
    read: true
  }
]

export function AlertFeed() {
  const [alerts, setAlerts] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    // Initialize with mock data
    const mockAlerts = generateMockAlerts()
    setAlerts(mockAlerts)
    setUnreadCount(mockAlerts.filter(alert => !alert.read).length)

    // Simulate real-time updates
    const interval = setInterval(() => {
      const newAlert = {
        id: Date.now(),
        type: ['success', 'warning', 'info', 'error'][Math.floor(Math.random() * 4)],
        title: 'System Update',
        message: `New activity detected at ${new Date().toLocaleTimeString()}`,
        timestamp: new Date(),
        read: false
      }
      
      setAlerts(prev => [newAlert, ...prev.slice(0, 9)]) // Keep only 10 alerts
      setUnreadCount(prev => prev + 1)
    }, 30000) // New alert every 30 seconds

    return () => clearInterval(interval)
  }, [])

  const markAsRead = (id) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, read: true } : alert
    ))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, read: true })))
    setUnreadCount(0)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Real-time Alerts
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Mark all read
            </button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          <div className="space-y-3">
            {alerts.map((alert) => {
              const AlertIcon = alertTypes[alert.type].icon
              return (
                <div 
                  key={alert.id}
                  className={`flex gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    alert.read ? 'bg-muted/30' : alertTypes[alert.type].bg
                  }`}
                  onClick={() => !alert.read && markAsRead(alert.id)}
                >
                  <AlertIcon className={`h-5 w-5 mt-0.5 ${alertTypes[alert.type].color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h4 className={`text-sm font-medium ${!alert.read ? 'font-semibold' : ''}`}>
                        {alert.title}
                      </h4>
                      {!alert.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}