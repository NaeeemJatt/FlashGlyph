import { Code, Send, CheckCircle } from 'lucide-react'

export default function APIDocsPage() {
  const curlExample = `curl -X POST "http://localhost:8000/api/v1/detect" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "аррӏе.com",
    "check_whitelist": true,
    "check_blacklist": true
  }'`

  const pythonExample = `import requests

response = requests.post(
    "http://localhost:8000/api/v1/detect",
    json={
        "text": "аррӏе.com",
        "check_whitelist": True,
        "check_blacklist": True
    }
)

result = response.json()
print(f"Risk Score: {result['risk_score']}")
print(f"Status: {result['status']}")`

  const javascriptExample = `const response = await fetch('http://localhost:8000/api/v1/detect', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: 'аррӏе.com',
    check_whitelist: true,
    check_blacklist: true
  })
});

const result = await response.json();
console.log('Risk Score:', result.risk_score);
console.log('Status:', result.status);`

  const responseExample = `{
  "original_string": "аррӏе.com",
  "normalized_string": "apple.com",
  "skeleton": "apple.com",
  "status": "HIGH_RISK",
  "risk_score": 75.5,
  "confidence_interval": [70.5, 80.5],
  "homoglyphs": [
    {
      "position": 0,
      "original_char": "а",
      "unicode_point": "U+0430",
      "script": "Cyrillic",
      "skeleton_char": "a",
      "similarity_level": "high",
      "confidence": 0.95
    }
  ],
  "script_mixing": {
    "Cyrillic": 3,
    "Latin": 4
  },
  "script_mixing_ratio": 0.43,
  "punycode": null,
  "is_whitelisted": false,
  "is_blacklisted": false
}`

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50">
        <div className="flex items-center space-x-4 mb-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400 shadow-lg">
            <Code className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold gradient-text">API Documentation</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              RESTful API for homoglyph detection and risk scoring. All endpoints accept and return JSON.
            </p>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl shadow-xl p-6 border border-white/20 dark:border-gray-700/50">
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 mb-4">Base URL</h2>
        <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border-2 border-primary-200 dark:border-primary-900/50 font-mono text-lg font-semibold text-primary-700 dark:text-primary-400 shadow-sm">
          http://localhost:8000/api/v1
        </div>
      </div>

      <div className="glass rounded-2xl shadow-xl p-8 border border-white/20 dark:border-gray-700/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 rounded-lg bg-gradient-to-br from-primary-600 to-primary-500 dark:from-primary-500 dark:to-primary-400">
            <Send className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">POST /detect</h2>
        </div>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
          Analyze a single string for homoglyphs. Returns detailed detection results including detected homoglyphs,
          risk score, and script mixing analysis.
        </p>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4 flex items-center">
          <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
          Request
        </h3>
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-6 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
          <pre className="text-sm">
            <code>{JSON.stringify(
              {
                text: 'аррӏе.com',
                check_whitelist: true,
                check_blacklist: true,
              },
              null,
              2
            )}</code>
          </pre>
        </div>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4 flex items-center">
          <span className="w-1 h-6 bg-primary-400 rounded-full mr-3"></span>
          Response
        </h3>
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-6 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
          <pre className="text-sm">
            <code>{responseExample}</code>
          </pre>
        </div>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4 flex items-center">
          <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
          Code Examples
        </h3>
        <div className="space-y-5">
          <div>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 px-2">cURL</p>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-5 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
              <pre className="text-sm">
                <code>{curlExample}</code>
              </pre>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 px-2">Python</p>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-5 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
              <pre className="text-sm">
                <code>{pythonExample}</code>
              </pre>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 px-2">JavaScript</p>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-5 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
              <pre className="text-sm">
                <code>{javascriptExample}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl shadow-xl p-8 border border-white/20 dark:border-gray-700/50">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-4">POST /batchDetect</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
          Analyze multiple strings in batch. Supports up to 1000 strings per request.
        </p>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4 flex items-center">
          <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
          Request
        </h3>
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-6 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
          <pre className="text-sm">
            <code>{JSON.stringify(
              {
                texts: ['аррӏе.com', 'goоgle.com', 'example.com'],
                check_whitelist: true,
                check_blacklist: true,
              },
              null,
              2
            )}</code>
          </pre>
        </div>
      </div>

      <div className="glass rounded-2xl shadow-xl p-8 border border-white/20 dark:border-gray-700/50">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-4">POST /riskScore</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
          Calculate detailed risk score with explanation and contributing factors.
        </p>

        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-4 flex items-center">
          <span className="w-1 h-6 bg-primary-500 rounded-full mr-3"></span>
          Request
        </h3>
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-100 p-6 rounded-xl overflow-x-auto shadow-2xl border border-gray-700">
          <pre className="text-sm">
            <code>{JSON.stringify(
              {
                text: 'аррӏе.com',
                include_explanation: true,
              },
              null,
              2
            )}</code>
          </pre>
        </div>
      </div>

      <div className="glass rounded-2xl shadow-xl p-8 border border-white/20 dark:border-gray-700/50">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-4">GET /confusionSets</h2>
        <p className="text-gray-600 dark:text-gray-300 text-lg">Get the current confusion sets mapping used for detection.</p>
      </div>

      <div className="glass rounded-2xl shadow-xl p-8 border border-white/20 dark:border-gray-700/50">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-6">Whitelist & Blacklist Management</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border-2 border-primary-200 dark:border-primary-900/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">GET /whitelist</h3>
            <p className="text-gray-600 dark:text-gray-300">Get all whitelisted strings</p>
          </div>
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border-2 border-primary-200 dark:border-primary-900/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">POST /whitelist</h3>
            <p className="text-gray-600 dark:text-gray-300">Add a string to the whitelist</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border-2 border-red-200 dark:border-red-900/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">GET /blacklist</h3>
            <p className="text-gray-600 dark:text-gray-300">Get all blacklisted strings</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-gray-900 p-5 rounded-xl border-2 border-red-200 dark:border-red-900/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">POST /blacklist</h3>
            <p className="text-gray-600 dark:text-gray-300">Add a string to the blacklist</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 border-2 border-primary-300 dark:border-primary-900/50 rounded-2xl p-6 shadow-xl">
        <div className="flex items-start space-x-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-500 shadow-lg flex-shrink-0">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-primary-900 dark:text-primary-300 mb-2">Interactive API Testing</h3>
            <p className="text-primary-800 dark:text-primary-200 font-medium">
              Visit <code className="bg-white dark:bg-gray-800 px-3 py-1.5 rounded-lg font-mono text-primary-700 dark:text-primary-300 border border-primary-300 dark:border-primary-700 shadow-sm">http://localhost:8000/api/docs</code> for
              interactive Swagger UI documentation where you can test all endpoints directly.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

