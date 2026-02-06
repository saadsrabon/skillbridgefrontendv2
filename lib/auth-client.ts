import { createAuthClient } from "better-auth/react"
import { User } from "./types"
export const authClient = createAuthClient    ({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: "http://localhost:5000"
})