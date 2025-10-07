'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Simple heatmap representation for Indian states
export function MapCard({ title, description, data = [] }) {
  const getColorIntensity = (value, max) => {
    const intensity = value / max
    if (intensity > 0.8) return 'bg-blue-700'
    if (intensity > 0.6) return 'bg-blue-600'
    if (intensity > 0.4) return 'bg-blue-500'
    if (intensity > 0.2) return 'bg-blue-400'
    return 'bg-blue-300'
  }

  const maxStudents = Math.max(...data.map(d => d.students))
  const maxVerificationRate = Math.max(...data.map(d => d.verification_rate))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Legend */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">State-wise Distribution</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Low</span>
              <div className="flex">
                <div className="w-4 h-4 bg-blue-300"></div>
                <div className="w-4 h-4 bg-blue-400"></div>
                <div className="w-4 h-4 bg-blue-500"></div>
                <div className="w-4 h-4 bg-blue-600"></div>
                <div className="w-4 h-4 bg-blue-700"></div>
              </div>
              <span className="text-xs text-muted-foreground">High</span>
            </div>
          </div>

          {/* State Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {data.map((state) => (
              <div 
                key={state.code} 
                className={`p-3 rounded-lg border ${getColorIntensity(state.students, maxStudents)} text-white relative overflow-hidden`}
              >
                <div className="relative z-10">
                  <div className="font-semibold text-sm">{state.name}</div>
                  <div className="text-xs opacity-90">{state.students} students</div>
                  <div className="text-xs opacity-90">{state.verification_rate}% verified</div>
                  <div className="text-xs opacity-75">{state.universities} universities</div>
                </div>
                <div 
                  className="absolute inset-0 bg-gradient-to-br from-transparent to-black/20"
                ></div>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {data.reduce((sum, state) => sum + state.students, 0).toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Total Students</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {data.reduce((sum, state) => sum + state.universities, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Universities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {(data.reduce((sum, state) => sum + state.verification_rate, 0) / data.length).toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">Avg Verification</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}