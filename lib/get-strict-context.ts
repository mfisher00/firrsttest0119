import * as React from "react"

export function getStrictContext<T>(name: string) {
  const Context = React.createContext<T | null>(null)

  const useContextValue = () => {
    const value = React.useContext(Context)
    if (!value) {
      throw new Error(`${name} must be used within ${name}Provider`)
    }
    return value
  }

  return [Context.Provider, useContextValue] as const
}
