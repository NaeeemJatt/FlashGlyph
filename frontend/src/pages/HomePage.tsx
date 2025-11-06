import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, CheckCircle, XCircle, Loader2, Copy, Eye, EyeOff } from 'lucide-react'
import { detectionAPI, DetectionResult } from '../services/api'
import DetectionVisualization from '../components/DetectionVisualization'
import RiskScoreDisplay from '../components/RiskScoreDisplay'

export default function HomePage() {
  const [inputText, setInputText] = useState('')
  const [showPunycode, setShowPunycode] = useState(false)
  const [result, setResult] = useState<DetectionResult | null>(null)

  const detectMutation = useMutation({
    mutationFn: (text: string) => detectionAPI.detect(text),
    onSuccess: (data) => {
      setResult(data)
    },
  })

  const handleDetect = () => {
    if (inputText.trim()) {
      detectMutation.mutate(inputText)
    }
  }

  const handleExample = (example: string) => {
    setInputText(example)
    if (example.trim()) {
      detectMutation.mutate(example)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const examples = [
    { label: 'Cyrillic Spoof', text: 'аррӏе.com' },
    { label: 'Greek Mix', text: 'Αρрlе.com' },
    { label: 'Email Attack', text: 'admin@goоgle.com' },
    { label: 'Fullwidth', text: 'ｅxample.com' },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50">
        <div className="mb-6">
          <h1 className="text-4xl font-extrabold gradient-text mb-3">Homoglyph Detector</h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Detect visually similar Unicode characters used in phishing and spoofing attacks
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="input-text" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Enter text, domain, URL, or email address
            </label>
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <input
                  id="input-text"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleDetect()}
                  placeholder="e.g., аррӏе.com or admin@goоgle.com"
                  className="w-full px-5 py-4 text-lg border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                />
                {inputText && (
                  <button
                    onClick={() => setInputText('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>
                )}
              </div>
              <button
                onClick={handleDetect}
                disabled={!inputText.trim() || detectMutation.isPending}
                className="px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 dark:hover:from-primary-600 dark:hover:to-primary-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center space-x-2 shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/50 transition-all transform hover:scale-105 disabled:transform-none"
              >
                {detectMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <span>Detect</span>
                )}
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">Try these examples:</p>
            <div className="flex flex-wrap gap-3">
              {examples.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => handleExample(example.text)}
                  className="px-4 py-2 text-sm font-medium bg-white/60 dark:bg-gray-800/60 hover:bg-white dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-300 dark:hover:border-primary-600 transition-all shadow-sm hover:shadow-md transform hover:scale-105"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {result && (
        <>
          <div className="glass rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50 animate-slide-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">Detection Results</h2>
              <div className="flex items-center space-x-2">
                {result.status === 'CLEAN' ? (
                  <span className="flex items-center px-4 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full font-semibold shadow-md">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Clean
                  </span>
                ) : result.status === 'HIGH_RISK' || result.status === 'SPOOF' ? (
                  <span className="flex items-center px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full font-semibold shadow-md">
                    <XCircle className="h-5 w-5 mr-2" />
                    {result.status.replace('_', ' ')}
                  </span>
                ) : (
                  <span className="flex items-center px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full font-semibold shadow-md">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    {result.status.replace('_', ' ')}
                  </span>
                )}
              </div>
            </div>

            <RiskScoreDisplay riskScore={result.risk_score} status={result.status} />

            <div className="mt-8 space-y-5">
              <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-md">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                  <span className="w-2 h-2 bg-primary-500 rounded-full mr-2"></span>
                  Original String
                </h3>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg font-mono text-lg flex items-center justify-between border border-gray-100 dark:border-gray-700 shadow-sm">
                  <span className="break-all text-gray-900 dark:text-gray-100">{result.original_string}</span>
                  <button
                    onClick={() => copyToClipboard(result.original_string)}
                    className="ml-3 p-2 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors flex-shrink-0"
                    title="Copy"
                  >
                    <Copy className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                  </button>
                </div>
              </div>

              {result.skeleton !== result.original_string && (
                <div className="bg-gradient-to-br from-white to-primary-50 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border border-primary-200 dark:border-primary-900/50 shadow-md">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                    <span className="w-2 h-2 bg-primary-500 rounded-full mr-2"></span>
                    Skeleton (Normalized)
                  </h3>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg font-mono text-lg flex items-center justify-between border border-primary-100 dark:border-gray-700 shadow-sm">
                    <span className="break-all text-gray-900 dark:text-gray-100">{result.skeleton}</span>
                    <button
                      onClick={() => copyToClipboard(result.skeleton)}
                      className="ml-3 p-2 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors flex-shrink-0"
                      title="Copy"
                    >
                      <Copy className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                    </button>
                  </div>
                </div>
              )}

              {result.punycode && (
                <div className="bg-gradient-to-br from-white to-yellow-50 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border border-yellow-200 dark:border-yellow-900/50 shadow-md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                      Punycode Representation
                    </h3>
                    <button
                      onClick={() => setShowPunycode(!showPunycode)}
                      className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 px-3 py-1 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
                    >
                      {showPunycode ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
                      {showPunycode ? 'Hide' : 'Show'} Punycode
                    </button>
                  </div>
                  {showPunycode && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 p-4 rounded-lg font-mono text-sm shadow-inner text-gray-900 dark:text-gray-100">
                      {result.punycode}
                    </div>
                  )}
                </div>
              )}
            </div>

            <DetectionVisualization result={result} />

            {result.homoglyphs.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                  <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
                  Detected Homoglyphs
                </h3>
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                    <thead className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-gray-700 dark:to-gray-800">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Position
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Character
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Unicode
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Script
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Maps To
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Similarity
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                      {result.homoglyphs.map((h, idx) => (
                        <tr key={idx} className="hover:bg-primary-50/50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">{h.position}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-xl font-bold text-primary-600 dark:text-primary-400">{h.original_char}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400 font-mono">{h.unicode_point}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-gradient-to-r from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-900/30 text-primary-800 dark:text-primary-300 border border-primary-300 dark:border-primary-700">
                              {h.script}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-gray-700 dark:text-gray-300">{h.skeleton_char}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span
                              className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                                h.similarity_level === 'high'
                                  ? 'bg-gradient-to-r from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-900/30 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700'
                                  : h.similarity_level === 'medium'
                                  ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 dark:from-yellow-900/50 dark:to-yellow-900/30 text-yellow-800 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-700'
                                  : 'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                              }`}
                            >
                              {h.similarity_level.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.script_mixing && Object.keys(result.script_mixing).length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                  <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
                  Script Mixing Analysis
                </h3>
                <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl border border-primary-200 dark:border-primary-900/50 shadow-md">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Script Mixing Ratio:</span>
                      <span className="text-2xl font-extrabold bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-400 dark:to-primary-300 bg-clip-text text-transparent">
                        {(result.script_mixing_ratio * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mt-2">
                      <div
                        className="bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${result.script_mixing_ratio * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(result.script_mixing).map(([script, count]) => (
                      <span key={script} className="px-4 py-2 bg-white dark:bg-gray-800 rounded-lg text-sm font-semibold shadow-sm border border-gray-200 dark:border-gray-700">
                        <span className="text-primary-600 dark:text-primary-400">{script}:</span> <span className="text-gray-900 dark:text-gray-100">{count}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {detectMutation.isError && (
        <div className="glass rounded-xl border-2 border-red-300 dark:border-red-700 shadow-xl p-6 animate-fade-in">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">Error</h3>
              <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                {detectMutation.error instanceof Error ? detectMutation.error.message : 'Unknown error'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

