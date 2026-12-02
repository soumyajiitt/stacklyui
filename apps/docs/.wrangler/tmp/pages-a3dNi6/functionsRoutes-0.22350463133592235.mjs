import { onRequestOptions as __api_suggest_ts_onRequestOptions } from "/Users/soumyajitbasak/Desktop/StacklyUI/stacklyui/apps/docs/functions/api/suggest.ts"
import { onRequestPost as __api_suggest_ts_onRequestPost } from "/Users/soumyajitbasak/Desktop/StacklyUI/stacklyui/apps/docs/functions/api/suggest.ts"

export const routes = [
    {
      routePath: "/api/suggest",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_suggest_ts_onRequestOptions],
    },
  {
      routePath: "/api/suggest",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_suggest_ts_onRequestPost],
    },
  ]