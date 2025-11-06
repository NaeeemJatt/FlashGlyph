import { AlertTriangle, Shield } from 'lucide-react'

interface RiskScoreDisplayProps {
  riskScore: number
  status: string
}

export default function RiskScoreDisplay({ riskScore, status }: RiskScoreDisplayProps) {
  const getSeverityConfig = () => {
    if (riskScore >= 70) {
      return {
        gradient: 'from-red-500 to-rose-600',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-300 dark:border-red-700',
        text: 'text-red-700 dark:text-red-300',
        shadow: 'shadow-red-500/50',
        label: 'Critical'
      }
    }
    if (riskScore >= 40) {
      return {
        gradient: 'from-red-500 to-rose-600',
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-300 dark:border-red-700',
        text: 'text-red-700 dark:text-red-300',
        shadow: 'shadow-red-500/50',
        label: 'High'
      }
    }
    if (riskScore >= 20) {
      return {
        gradient: 'from-yellow-400 to-amber-500',
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-300 dark:border-yellow-700',
        text: 'text-yellow-700 dark:text-yellow-300',
        shadow: 'shadow-yellow-500/50',
        label: 'Medium'
      }
    }
    return {
      gradient: 'from-primary-500 to-primary-400',
      bg: 'bg-primary-50 dark:bg-primary-900/20',
      border: 'border-primary-300 dark:border-primary-700',
      text: 'text-primary-700 dark:text-primary-300',
      shadow: 'shadow-primary-500/50',
      label: 'Low'
    }
  }

  const config = getSeverityConfig()

  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 ${config.border} ${config.bg} p-6 shadow-xl ${config.shadow}`}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/20 to-transparent rounded-full -mr-16 -mt-16"></div>
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${config.gradient} shadow-lg`}>
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider opacity-70">Risk Score</div>
              <div className={`text-4xl font-extrabold bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
                {riskScore.toFixed(1)}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">Severity</div>
            <div className={`inline-flex px-4 py-2 rounded-full bg-gradient-to-r ${config.gradient} text-white font-bold text-lg shadow-md`}>
              {config.label}
            </div>
          </div>
        </div>
        
        {/* Risk Score Bar */}
        <div className="mb-4">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className={`h-full bg-gradient-to-r ${config.gradient} rounded-full transition-all duration-1000 ease-out shadow-lg`}
              style={{ width: `${Math.min(riskScore, 100)}%` }}
            ></div>
          </div>
        </div>

        {riskScore >= 40 && (
          <div className={`mt-4 flex items-start space-x-3 pt-4 border-t ${config.border} animate-fade-in`}>
            <div className={`p-2 rounded-lg bg-gradient-to-br ${config.gradient} shadow-md flex-shrink-0`}>
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
            <p className={`text-sm font-medium ${config.text} leading-relaxed`}>
              This string contains suspicious characters. Exercise extreme caution before interacting with domains or links
              containing these characters. Consider blocking or flagging this input.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

