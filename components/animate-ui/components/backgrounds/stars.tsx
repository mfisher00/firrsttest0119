"use client"

import * as React from "react"
import {
  type HTMLMotionProps,
  motion,
  useMotionValue,
  useSpring,
  type SpringOptions,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

type StarLayerProps = HTMLMotionProps<"div"> & {
  count?: number
  size?: number
  transition?: Transition
  starColor?: string
}

function generateStars(count: number, starColor: string) {
  const shadows: string[] = []
  for (let i = 0; i < count; i += 1) {
    const x = Math.floor(Math.random() * 4000) - 2000
    const y = Math.floor(Math.random() * 4000) - 2000
    shadows.push(`${x}px ${y}px ${starColor}`)
  }
  return shadows.join(", ")
}

function StarLayer({
  count = 1000,
  size = 1,
  transition = { repeat: Infinity, duration: 50, ease: "linear" },
  starColor = "#fff",
  className,
  style,
  ...props
}: StarLayerProps) {
  const [boxShadow, setBoxShadow] = React.useState("")

  React.useEffect(() => {
    setBoxShadow(generateStars(count, starColor))
  }, [count, starColor])

  return (
    <motion.div
      className={cn("absolute left-1/2 top-1/2 rounded-full", className)}
      style={{
        width: size,
        height: size,
        boxShadow,
        ...style,
      }}
      animate={{ y: [0, 2000] }}
      transition={transition}
      {...props}
    />
  )
}

type StarsBackgroundProps = React.ComponentProps<"div"> & {
  factor?: number
  speed?: number
  transition?: SpringOptions
  starColor?: string
  pointerEvents?: boolean
}

function StarsBackground({
  children,
  className,
  factor = 0.05,
  speed = 50,
  transition = { stiffness: 50, damping: 20 },
  starColor = "#fff",
  pointerEvents = true,
  ...props
}: StarsBackgroundProps) {
  const offsetX = useMotionValue(0)
  const offsetY = useMotionValue(0)

  const springX = useSpring(offsetX, transition)
  const springY = useSpring(offsetY, transition)

  const handleMouseMove = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2
      const newOffsetX = -(event.clientX - centerX) * factor
      const newOffsetY = -(event.clientY - centerY) * factor
      offsetX.set(newOffsetX)
      offsetY.set(newOffsetY)
    },
    [offsetX, offsetY, factor]
  )

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onMouseMove={handleMouseMove}
      {...props}
    >
      <motion.div
        className={cn(
          "absolute inset-0",
          pointerEvents ? "pointer-events-auto" : "pointer-events-none"
        )}
        style={{ x: springX, y: springY }}
      >
        <StarLayer
          count={900}
          size={1}
          transition={{ repeat: Infinity, duration: speed, ease: "linear" }}
          starColor={starColor}
        />
        <StarLayer
          count={350}
          size={2}
          transition={{ repeat: Infinity, duration: speed * 1.5, ease: "linear" }}
          starColor={starColor}
        />
        <StarLayer
          count={120}
          size={3}
          transition={{ repeat: Infinity, duration: speed * 2, ease: "linear" }}
          starColor={starColor}
        />
      </motion.div>
      {children ? <div className="relative z-10">{children}</div> : null}
    </div>
  )
}

export { StarLayer, StarsBackground, type StarLayerProps, type StarsBackgroundProps }
