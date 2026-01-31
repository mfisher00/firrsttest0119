"use client"

import * as React from "react"
import type { HTMLMotionProps } from "motion/react"
import { AnimatePresence, motion } from "motion/react"

import { useControlledState } from "@/hooks/use-controlled-state"
import { cn } from "@/lib/utils"

type TabsContextValue = {
  value: string | undefined
  setValue: (value: string) => void
  layoutId: string
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

const useTabsContext = (componentName: string) => {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error(`${componentName} должен быть внутри TabGroup.`)
  }
  return context
}

type TabGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

const TabGroup = React.forwardRef<HTMLDivElement, TabGroupProps>(
  ({ className, value, defaultValue, onValueChange, ...props }, ref) => {
    const [activeValue, setActiveValue] = useControlledState({
      value,
      defaultValue,
      onChange: onValueChange,
    })
    const layoutId = React.useId()

    const contextValue = React.useMemo(
      () => ({
        value: activeValue,
        setValue: setActiveValue,
        layoutId,
      }),
      [activeValue, layoutId, setActiveValue]
    )

    return (
      <TabsContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn("flex w-full flex-col gap-6", className)}
          {...props}
        />
      </TabsContext.Provider>
    )
  }
)
TabGroup.displayName = "TabGroup"

type TabListProps = React.HTMLAttributes<HTMLDivElement>

const TabList = React.forwardRef<HTMLDivElement, TabListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative inline-flex h-11 items-center gap-1 rounded-xl border border-zinc-700/60 bg-zinc-900/50 p-1 text-zinc-400 shadow-sm backdrop-blur",
        className
      )}
      {...props}
    />
  )
)
TabList.displayName = "TabList"

type TabProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  value: string
}

const Tab = React.forwardRef<HTMLButtonElement, TabProps>(
  ({ className, value, children, onClick, type, ...props }, ref) => {
    const { value: activeValue, setValue, layoutId } = useTabsContext("Tab")
    const isActive = activeValue === value

    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={cn(
          "relative inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-zinc-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:pointer-events-none disabled:opacity-50",
          isActive && "text-zinc-100",
          className
        )}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) {
            setValue(value)
          }
        }}
        {...props}
      >
        {isActive ? (
          <motion.span
            layoutId={`tabs-pill-${layoutId}`}
            className="absolute inset-0 rounded-lg border border-zinc-600/60 bg-zinc-800/70 shadow-sm"
            transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
          />
        ) : null}
        <span className="relative z-10">{children}</span>
      </button>
    )
  }
)
Tab.displayName = "Tab"

type TabPanelsProps = React.HTMLAttributes<HTMLDivElement>

const TabPanels = React.forwardRef<HTMLDivElement, TabPanelsProps>(
  ({ className, children, ...props }, ref) => {
    const { value } = useTabsContext("TabPanels")
    const panels = React.Children.toArray(children).filter(
      React.isValidElement
    ) as React.ReactElement<TabPanelProps>[]
    const activePanel =
      panels.find((panel) => panel.props.value === value) ?? null

    return (
      <div ref={ref} className={cn("mt-6", className)} {...props}>
        <AnimatePresence mode="wait" initial={false}>
          {activePanel
            ? React.cloneElement(activePanel, { key: value })
            : null}
        </AnimatePresence>
      </div>
    )
  }
)
TabPanels.displayName = "TabPanels"

type TabPanelProps = Omit<HTMLMotionProps<"div">, "value"> & {
  value: string
}

const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(
  ({ className, children, ...props }, ref) => (
    <motion.div
      ref={ref}
      className={cn(
        "rounded-2xl border border-zinc-800/70 bg-zinc-900/40 p-6 text-zinc-100 shadow-lg",
        className
      )}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      {...props}
    >
      {children}
    </motion.div>
  )
)
TabPanel.displayName = "TabPanel"

export { TabGroup, TabList, Tab, TabPanels, TabPanel }
