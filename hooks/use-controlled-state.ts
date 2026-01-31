"use client"

import * as React from "react"

type UseControlledStateProps<T> = {
   value?: T
   defaultValue?: T
   onChange?: (value: T) => void
 }
 
export function useControlledState<T>({
   value,
   defaultValue,
   onChange,
 }: UseControlledStateProps<T>) {
   const [internalValue, setInternalValue] = React.useState<T | undefined>(
     defaultValue
   )
 
   const isControlled = value !== undefined
   const state = (isControlled ? value : internalValue) as T
 
   const setState = React.useCallback(
     (next: T) => {
       if (!isControlled) {
         setInternalValue(next)
       }
       onChange?.(next)
     },
     [isControlled, onChange]
   )
 
   return [state, setState] as const
 }
