import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Upload, FileText, Download, Loader2, AlertCircle } from 'lucide-react'
import { detectionAPI, DetectionResult } from '../services/api'

export default function BatchPage() {
  const [inputText, setInputText] = useState('')
  const [results, setResults] = useState<DetectionResult[]>([])
  const [fileContent, setFileContent] = useState<string>('')

  const batchMutation = useMutation({
    mutationFn: (texts: string[]) => detectionAPI.batchDetect(texts),
    onSuccess: (data) => {
      setResults(data.results)
    },
  })

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        setFileContent(content)
        // Parse CSV or JSON
        const lines = content.split('\n').filter((line) => line.trim())
        setInputText(lines.join('\n'))
      }
      reader.readAsText(file)
    }
  }

  const handleBatchDetect = () => {
    const lines = inputText.split('\n').filter((line) => line.trim())
    if (lines.length > 0) {
      batchMutation.mutate(lines.slice(0, 1000)) // Limit to 1000
    }
  }

  const downloadResults = () => {
    const csv = [
      ['Original String', 'Status', 'Risk Score', 'Homoglyph Count', 'Skeleton'].join(','),
      ...results.map((r) =>
        [
          `"${r.original_string}"`,
          r.status,
          r.risk_score.toFixed(2),
          r.homoglyphs.length,
          `"${r.skeleton}"`,
        ].join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flashglyph-results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const flaggedCount = results.filter((r) => r.status !== 'CLEAN').length

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50">
        <div className="mb-6">
          <h1 className="text-4xl font-extrabold gradient-text mb-3">Batch Detection</h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Process multiple strings at once. Upload a file or paste multiple lines of text.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label htmlFor="file-upload" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Upload File (CSV, TXT, or one entry per line)
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 text-white rounded-xl hover:from-primary-700 hover:to-primary-600 dark:hover:from-primary-600 dark:hover:to-primary-500 cursor-pointer shadow-lg shadow-primary-500/50 hover:shadow-xl transition-all transform hover:scale-105 font-semibold">
                <Upload className="h-5 w-5 mr-2" />
                Choose File
                <input
                  id="file-upload"
                  type="file"
                  accept=".txt,.csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {fileContent && (
                <span className="text-sm text-primary-600 dark:text-primary-400 flex items-center font-semibold bg-primary-50 dark:bg-primary-900/30 px-4 py-2 rounded-lg border border-primary-200 dark:border-primary-700">
                  <FileText className="h-4 w-4 mr-2" />
                  File loaded successfully
                </span>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="batch-input" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Or paste text (one entry per line, max 1000 entries)
            </label>
            <textarea
              id="batch-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={12}
              placeholder="Enter multiple strings, one per line&#10;аррӏе.com&#10;goоgle.com&#10;example.com"
              className="w-full px-5 py-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm font-mono text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <button
            onClick={handleBatchDetect}
            disabled={!inputText.trim() || batchMutation.isPending}
            className="w-full px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 dark:hover:from-primary-600 dark:hover:to-primary-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg shadow-primary-500/50 hover:shadow-xl transition-all transform hover:scale-105 disabled:transform-none"
          >
            {batchMutation.isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <FileText className="h-5 w-5" />
                <span>Process Batch</span>
              </>
            )}
          </button>

          {inputText && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {inputText.split('\n').filter((l) => l.trim()).length} entries ready to process
            </p>
          )}
        </div>
      </div>

      {batchMutation.isSuccess && (
        <div className="glass rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50 animate-slide-in">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">Batch Results</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center space-x-2">
                <span className="font-semibold">Processed:</span>
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full font-bold">{results.length}</span>
                <span className="font-semibold">Flagged:</span>
                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full font-bold">{flaggedCount}</span>
              </p>
            </div>
            {results.length > 0 && (
              <button
                onClick={downloadResults}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 text-white font-semibold rounded-xl hover:from-primary-700 hover:to-primary-600 dark:hover:from-primary-600 dark:hover:to-primary-500 shadow-lg shadow-primary-500/50 hover:shadow-xl transition-all transform hover:scale-105"
              >
                <Download className="h-5 w-5 mr-2" />
                Download CSV
              </button>
            )}
          </div>

          {results.length > 0 && (
            <div className="overflow-x-auto rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                    <thead className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-gray-700 dark:to-gray-800">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Original
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Risk Score
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Homoglyphs
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Skeleton
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                      {results.map((result, idx) => (
                        <tr key={idx} className={`hover:bg-primary-50/50 dark:hover:bg-gray-700/50 transition-colors ${result.status !== 'CLEAN' ? 'bg-yellow-50/50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600' : ''}`}>
                          <td className="px-6 py-4 text-sm font-mono font-semibold text-gray-900 dark:text-gray-100">{result.original_string}</td>
                          <td className="px-6 py-4 text-sm">
                            <span
                              className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                                result.status === 'CLEAN'
                                  ? 'bg-gradient-to-r from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-900/30 text-primary-800 dark:text-primary-300 border border-primary-300 dark:border-primary-700'
                                  : result.status === 'HIGH_RISK' || result.status === 'SPOOF'
                                  ? 'bg-gradient-to-r from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-900/30 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700'
                                  : 'bg-gradient-to-r from-yellow-100 to-yellow-200 dark:from-yellow-900/50 dark:to-yellow-900/30 text-yellow-800 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-700'
                              }`}
                            >
                              {result.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-extrabold text-gray-900 dark:text-gray-100">{result.risk_score.toFixed(1)}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full font-semibold">
                              {result.homoglyphs.length}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-mono font-semibold text-gray-900 dark:text-gray-100">{result.skeleton}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {batchMutation.isError && (
        <div className="glass rounded-xl border-2 border-red-300 shadow-xl p-6 animate-fade-in">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">
                {batchMutation.error instanceof Error ? batchMutation.error.message : 'Unknown error'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

