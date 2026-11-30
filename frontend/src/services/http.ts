import { API_BASE_URL } from "@/config/env"
import { useAuthStore } from "@/store/authStore"



type HttpOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown
}

type ErrorBody = {
    fieldErrors?: Record<string, string[]> | null
}

function buildHeaders(hasBody: boolean): Record<string, string> {
    const headers: Record<string, string> = {}
    const token = localStorage.getItem("token")

    if(token) {
        headers["Authorization"] = `Bearer ${token}`
    }

    if(hasBody) {
        headers["Content-Type"] = "application/json"
    }

    return headers
}


async function toApiError(res: Response): Promise<ApiError> {
    const errorBody = (await res.json().catch(() => null)) as ErrorBody | null
    return new ApiError(res.status, errorBody?.fieldErrors ?? {})
}




export class ApiError extends Error {
   readonly status: number
   readonly fieldErrors: Record<string, string[]>

   constructor(status: number, fieldErrors: Record<string, string[]> = {}) {
    super(`Request failed with status ${status}`)
    this.name = "ApiError"
    this.status = status
    this.fieldErrors = fieldErrors
   }
}

const RETRY_DELAYS_MS = [2000, 5000]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function isRetryable(error: unknown): boolean {
    if(error instanceof ApiError) {
        return error.status >= 500
    }

    return true
}


async function sendRequest<T>(path: string, options: HttpOptions): Promise<T> {
   
   const body = options.body ? JSON.stringify(options.body) : undefined

   const res = await fetch(`${API_BASE_URL}${path}`, {
        method: options.method, 
        headers: buildHeaders(body !== undefined),
        body, 
   })

   if(res.status === 401) useAuthStore.getState().logout()
   if(!res.ok) throw await toApiError(res)
   if(res.status === 204) return undefined as T
    
    return res.json() as Promise<T>

}



export async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {

   const method = options.method ?? "GET"
    const attempts = method === "GET" ? RETRY_DELAYS_MS.length + 1 : 1
 
    for (let attempt = 0; attempt < attempts; attempt++) {
        try {
            return await sendRequest<T>(path, options)
        } catch (error) {
            if (attempt === attempts - 1 || !isRetryable(error)) throw error
            await sleep(RETRY_DELAYS_MS[attempt])
        }
    }
 
    throw new Error("unreachable")

} 