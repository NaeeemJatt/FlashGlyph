import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface HomoglyphMatch {
  position: number
  original_char: string
  unicode_point: string
  script: string
  skeleton_char: string
  similarity_level: string
  confidence: number
}

export interface DetectionResult {
  original_string: string
  normalized_string: string
  skeleton: string
  status: string
  risk_score: number
  confidence_interval: [number, number]
  homoglyphs: HomoglyphMatch[]
  script_mixing: Record<string, number>
  script_mixing_ratio: number
  punycode: string | null
  is_whitelisted: boolean
  is_blacklisted: boolean
}

export interface RiskScoreResponse {
  text: string
  risk_score: number
  severity: string
  confidence_interval: [number, number]
  explanation: Record<string, any>
  contributing_factors: Array<{
    factor: string
    impact: string
    details: string
  }>
}

export const detectionAPI = {
  detect: async (text: string, checkWhitelist = true, checkBlacklist = true): Promise<DetectionResult> => {
    const response = await apiClient.post<DetectionResult>('/api/v1/detect', {
      text,
      check_whitelist: checkWhitelist,
      check_blacklist: checkBlacklist,
    })
    return response.data
  },

  batchDetect: async (texts: string[]): Promise<{ results: DetectionResult[]; total_processed: number; total_flagged: number }> => {
    const response = await apiClient.post('/api/v1/batchDetect', { texts })
    return response.data
  },

  riskScore: async (text: string, includeExplanation = true): Promise<RiskScoreResponse> => {
    const response = await apiClient.post<RiskScoreResponse>('/api/v1/riskScore', {
      text,
      include_explanation: includeExplanation,
    })
    return response.data
  },
}

export default apiClient

