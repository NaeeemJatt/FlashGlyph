import { CheckCircle, AlertTriangle } from 'lucide-react'
import { DetectionResult } from '../services/api'

interface DetectionVisualizationProps {
  result: DetectionResult
}

export default function DetectionVisualization({ result }: DetectionVisualizationProps) {
  const getCharInfo = (char: string, index: number) => {
    const homoglyph = result.homoglyphs.find((h) => h.position === index)
    const isHomoglyph = homoglyph !== undefined
    const isEnglish = !isHomoglyph && /[a-zA-Z0-9]/.test(char)
    
    return {
      char,
      index,
      isHomoglyph,
      isEnglish,
      homoglyph,
      script: homoglyph?.script || 'Latin',
      unicode: homoglyph?.unicode_point || `U+${char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`,
      mapsTo: homoglyph?.skeleton_char || char
    }
  }

  const getCharColor = (charInfo: ReturnType<typeof getCharInfo>): string => {
    if (charInfo.isHomoglyph) {
      switch (charInfo.homoglyph?.script) {
        case 'Cyrillic':
          return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700'
        case 'Greek':
          return 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700'
        case 'CJK':
          return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/30 border-slate-300 dark:border-slate-700'
        default:
          return 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700'
      }
    }
    if (charInfo.isEnglish) {
      return 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600'
    }
    return 'text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
  }

  const characters = result.original_string.split('').map((char, index) => getCharInfo(char, index))
  const homoglyphCount = characters.filter(c => c.isHomoglyph).length
  const englishCount = characters.filter(c => c.isEnglish).length

  return (
    <div className="mt-8">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
        <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
        Character Analysis
      </h3>
      
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 p-4 rounded-xl border-2 border-gray-300 dark:border-gray-700 text-center">
          <div className="text-2xl font-extrabold text-gray-700 dark:text-gray-300">{result.original_string.length}</div>
          <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">Total Characters</div>
        </div>
        <div className="bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-900/20 p-4 rounded-xl border-2 border-primary-300 dark:border-primary-700 text-center">
          <div className="text-2xl font-extrabold text-primary-700 dark:text-primary-400">{englishCount}</div>
          <div className="text-xs font-semibold text-primary-600 dark:text-primary-500 mt-1">Normal English</div>
        </div>
        <div className="bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/30 dark:to-red-900/20 p-4 rounded-xl border-2 border-red-300 dark:border-red-700 text-center">
          <div className="text-2xl font-extrabold text-red-700 dark:text-red-400">{homoglyphCount}</div>
          <div className="text-xs font-semibold text-red-600 dark:text-red-500 mt-1">Homoglyphs</div>
        </div>
      </div>

      {/* Character Visualization */}
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg mb-6">
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Character Breakdown</h4>
          <div className="flex flex-wrap gap-2 text-3xl font-mono font-bold justify-center">
            {characters.map((charInfo) => {
              const colorClasses = getCharColor(charInfo)
              return (
                <div key={charInfo.index} className="relative group">
                  <span
                    className={`px-3 py-2 rounded-lg transition-all transform hover:scale-125 hover:z-10 border-2 font-bold shadow-md ${colorClasses}`}
                    title={
                      charInfo.isHomoglyph
                        ? `⚠️ HOMOGLYPH: ${charInfo.char} (${charInfo.unicode}) - ${charInfo.script} → ${charInfo.mapsTo}`
                        : charInfo.isEnglish
                        ? `✓ Normal English: ${charInfo.char}`
                        : `Other character: ${charInfo.char}`
                    }
                  >
                    {charInfo.char}
                  </span>
                  {charInfo.isHomoglyph && (
                    <div className="absolute -top-1 -right-1">
                      <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" fill="currentColor" />
                    </div>
                  )}
                  {charInfo.isEnglish && !charInfo.isHomoglyph && (
                    <div className="absolute -top-1 -right-1">
                      <CheckCircle className="h-4 w-4 text-primary-600 dark:text-primary-400" fill="currentColor" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Character-by-Character Details */}
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Character Details</h4>
        <div className="space-y-2">
          {characters.map((charInfo) => (
            <div
              key={charInfo.index}
              className={`flex items-center justify-between p-3 rounded-lg border-2 ${
                charInfo.isHomoglyph
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-700'
                  : charInfo.isEnglish
                  ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700'
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 w-8">#{charInfo.index}</span>
                  <span className="text-2xl font-mono font-bold">{charInfo.char}</span>
                  {charInfo.isHomoglyph ? (
                    <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  ) : charInfo.isEnglish ? (
                    <CheckCircle className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                  ) : null}
                </div>
                <div className="flex flex-col">
                  {charInfo.isHomoglyph ? (
                    <>
                      <span className="text-xs font-semibold text-red-700 dark:text-red-400">
                        ⚠️ HOMOGLYPH - {charInfo.homoglyph?.script}
                      </span>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        Unicode: {charInfo.unicode} → Maps to: {charInfo.mapsTo}
                      </span>
                    </>
                  ) : charInfo.isEnglish ? (
                    <span className="text-xs font-semibold text-primary-700 dark:text-primary-400">
                      ✓ Normal English Character
                    </span>
                  ) : (
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      Other character (punctuation/symbol)
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                {charInfo.isHomoglyph && (
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-200 dark:bg-red-900/50 text-red-800 dark:text-red-300">
                    Suspicious
                  </span>
                )}
                {charInfo.isEnglish && !charInfo.isHomoglyph && (
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-primary-200 dark:bg-primary-900/50 text-primary-800 dark:text-primary-300">
                    Safe
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      {result.homoglyphs.length > 0 && (
        <div className="mt-6 pt-6 border-t-2 border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Legend</h4>
          <div className="flex flex-wrap gap-4 text-sm font-semibold justify-center">
            <div className="flex items-center px-4 py-2 bg-primary-50 dark:bg-primary-900/30 rounded-lg border-2 border-primary-300 dark:border-primary-700 shadow-sm">
              <CheckCircle className="h-4 w-4 text-primary-600 dark:text-primary-400 mr-2" />
              <span className="text-primary-700 dark:text-primary-300">Normal English</span>
            </div>
            <div className="flex items-center px-4 py-2 bg-red-50 dark:bg-red-900/30 rounded-lg border-2 border-red-300 dark:border-red-700 shadow-sm">
              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mr-2" />
              <span className="text-red-700 dark:text-red-300">Cyrillic Homoglyph</span>
            </div>
            <div className="flex items-center px-4 py-2 bg-primary-50 dark:bg-primary-900/30 rounded-lg border-2 border-primary-300 dark:border-primary-700 shadow-sm">
              <AlertTriangle className="h-4 w-4 text-primary-600 dark:text-primary-400 mr-2" />
              <span className="text-primary-700 dark:text-primary-300">Greek Homoglyph</span>
            </div>
            <div className="flex items-center px-4 py-2 bg-slate-50 dark:bg-slate-900/30 rounded-lg border-2 border-slate-300 dark:border-slate-700 shadow-sm">
              <AlertTriangle className="h-4 w-4 text-slate-600 dark:text-slate-400 mr-2" />
              <span className="text-slate-700 dark:text-slate-300">Other Script Homoglyph</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

