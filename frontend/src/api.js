const cookie = (name) => document.cookie.split('; ').find((c) => c.startsWith(name + '='))?.slice(name.length + 1)

/** An error whose message can be shown as is. `fields` maps form fields to their own messages. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

/** The error once `name` has been corrected, or null when nothing else is wrong. */
export function withoutField(error, name) {
  if (!error?.fields?.[name]) return error
  const { [name]: _, ...fields } = error.fields
  return Object.keys(fields).length ? new ApiError(error.status, error.message, fields) : null
}

async function request(method, path, body) {
  const headers = {}
  if (method !== 'GET') {
    // Any response sets the CSRF cookie, so ask for one if this is the first request.
    if (!cookie('XSRF-TOKEN')) await fetch('/api/auth/me')
    headers['X-XSRF-TOKEN'] = cookie('XSRF-TOKEN')
  }
  if (body && !(body instanceof FormData) && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch('/api' + path, { method, headers, body })
  } catch {
    throw new ApiError(0, "Can't reach PawMatch. Check your connection and try again.")
  }
  if (response.ok) return response.status === 204 ? null : response.json()

  const problem = await response.json().catch(() => ({}))
  if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('signed-out'))
  throw new ApiError(response.status, problem.detail ?? 'Something went wrong on our side. Try again in a moment.', problem.fields)
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
}
