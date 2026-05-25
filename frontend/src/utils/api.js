const BASE_URL = import.meta.env.VITE_API_URL || '/api'

let authToken = null
let getRefreshToken = () => null
let onAuthFail = () => {}
let onTokenRefresh = (newToken, newRefreshToken) => {}

export const setAuthToken  = (t) => { authToken = t }
export const clearAuthToken = () => { authToken = null }
export const setupInterceptors = (getRefresh, onFail, onRefresh) => {
  getRefreshToken = getRefresh
  onAuthFail = onFail
  onTokenRefresh = onRefresh
}

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

const req = async (method, path, body = null) => {
  const executeRequest = async (tokenOverride = null) => {
    const headers = { 'Content-Type': 'application/json' }
    const tokenToUse = tokenOverride || authToken
    if (tokenToUse) headers['Authorization'] = `Bearer ${tokenToUse}`
    
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
    
    let data
    try {
      data = await res.json()
    } catch {
      data = null
    }

    if (!res.ok) {
      const error = new Error(data?.message || 'Request failed')
      error.status = res.status
      error.data = data
      throw error
    }
    
    return data
  }

  try {
    return await executeRequest()
  } catch (error) {
    const isAuthPath = path === '/auth/login' || path === '/auth/refresh' || path === '/auth/logout'
    if (error.status === 401 && !isAuthPath) {
      if (isRefreshing) {
        try {
          const newToken = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          })
          return await executeRequest(newToken)
        } catch (err) {
          throw err
        }
      }

      isRefreshing = true

      try {
        const refreshToken = getRefreshToken()
        if (!refreshToken) throw new Error('No refresh token available')

        const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: refreshToken })
        })

        let refreshData
        try { refreshData = await refreshRes.json() } catch { refreshData = null }

        if (!refreshRes.ok) {
          throw new Error(refreshData?.message || 'Refresh failed')
        }

        const { token: newToken, refreshToken: newRefreshToken } = refreshData
        
        setAuthToken(newToken)
        if (onTokenRefresh) onTokenRefresh(newToken, newRefreshToken)
        
        processQueue(null, newToken)
        isRefreshing = false

        return await executeRequest(newToken)
      } catch (refreshError) {
        processQueue(refreshError, null)
        isRefreshing = false
        if (onAuthFail) onAuthFail()
        throw new Error('Session expired. Please log in again.')
      }
    }
    throw error
  }
}

export const api = {
  get:    (path)        => req('GET',    path),
  post:   (path, body)  => req('POST',   path, body),
  put:    (path, body)  => req('PUT',    path, body),
  patch:  (path, body)  => req('PATCH',  path, body),
  delete: (path)        => req('DELETE', path),
}

export const authAPI = {
  register: (d)      => api.post('/auth/register', d),
  login:    (d)      => api.post('/auth/login', d),
  me:       ()       => api.get('/auth/me'),
  logout:   ()       => api.post('/auth/logout'),
  refresh:  (token)  => api.post('/auth/refresh', { token }),
  settings: (d)      => api.patch('/auth/settings', d),
}

export const topicsAPI = {
  // Skill-level
  getAll:   ()           => api.get('/topics'),
  getOne:   (id)         => api.get(`/topics/${id}`),
  create:   (d)          => api.post('/topics', d),
  update:   (id, d)      => api.put(`/topics/${id}`, d),
  delete:   (id)         => api.delete(`/topics/${id}`),
  addHours: (id, hours)  => api.patch(`/topics/${id}/hours`, { hours }),

  // Main Topics
  addMainTopic:    (skillId, d)          => api.post(`/topics/${skillId}/main-topics`, d),
  updateMainTopic: (skillId, mtId, d)    => api.put(`/topics/${skillId}/main-topics/${mtId}`, d),
  deleteMainTopic: (skillId, mtId)       => api.delete(`/topics/${skillId}/main-topics/${mtId}`),
  addMainTopicHours: (skillId, mtId, hours) => api.patch(`/topics/${skillId}/main-topics/${mtId}/hours`, { hours }),

  // Sub Topics
  addSubTopic:    (skillId, mtId, d)       => api.post(`/topics/${skillId}/main-topics/${mtId}/sub-topics`, d),
  updateSubTopic: (skillId, mtId, stId, d) => api.put(`/topics/${skillId}/main-topics/${mtId}/sub-topics/${stId}`, d),
  deleteSubTopic: (skillId, mtId, stId)    => api.delete(`/topics/${skillId}/main-topics/${mtId}/sub-topics/${stId}`),
  addSubTopicHours: (skillId, mtId, stId, hours) => api.patch(`/topics/${skillId}/main-topics/${mtId}/sub-topics/${stId}/hours`, { hours }),
}

export const sessionsAPI = {
  getAll:   (p)     => api.get(`/sessions?${new URLSearchParams(p)}`),
  start:    (d)     => api.post('/sessions/start', d),
  end:      (id, d) => api.patch(`/sessions/${id}/end`, d),
  getStats: ()      => api.get('/sessions/stats'),
}

export const notesAPI = {
  getAll:  (p)      => api.get(`/notes?${new URLSearchParams(p)}`),
  getOne:  (id)     => api.get(`/notes/${id}`),
  search:  (q)      => api.get(`/notes/search?q=${encodeURIComponent(q)}`),
  create:  (d)      => api.post('/notes', d),
  update:  (id, d)  => api.put(`/notes/${id}`, d),
  delete:  (id)     => api.delete(`/notes/${id}`),
}

export const blocksAPI = {
  getByDate: (date)         => api.get(`/blocks?date=${date}`),
  getRange:  (start, end)   => api.get(`/blocks?start=${start}&end=${end}`),
  create:    (d)            => api.post('/blocks', d),
  update:    (id, d)        => api.put(`/blocks/${id}`, d),
  complete:  (id)           => api.patch(`/blocks/${id}/complete`),
  delete:    (id)           => api.delete(`/blocks/${id}`),
}

export const plansAPI = {
  getAll:  ()        => api.get('/plans'),
  create:  (d)       => api.post('/plans', d),
  update:  (id, d)   => api.put(`/plans/${id}`, d),
  delete:  (id)      => api.delete(`/plans/${id}`),
}

export const revisionsAPI = {
  getDue:   ()           => api.get('/revisions/due'),
  getAll:   ()           => api.get('/revisions'),
  schedule: (topicId)    => api.post(`/revisions/${topicId}/schedule`),
  complete: (id, quality)=> api.patch(`/revisions/${id}/complete`, { quality }),
}

export const statsAPI = {
  dashboard: ()      => api.get('/stats/dashboard'),
  heatmap:   (year)  => api.get(`/stats/heatmap?year=${year}`),
}
