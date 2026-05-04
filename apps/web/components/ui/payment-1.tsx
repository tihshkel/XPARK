"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export type PaymentMethod = {
  id: string | number
  icon: React.ReactNode
  label: string
  description: string
}

export type PaymentMethodSelectorProps = {
  title: string
  actionText: string
  methods: PaymentMethod[]
  defaultSelectedId?: string | number
  onActionClick?: () => void
  onSelectionChange?: (id: string | number) => void
  className?: string
}

export const PaymentMethodSelector = ({
  title,
  actionText,
  methods,
  defaultSelectedId,
  onActionClick,
  onSelectionChange,
  className,
}: PaymentMethodSelectorProps) => {
  const titleId = React.useId()
  const [selectedId, setSelectedId] = React.useState<string | number | null>(() => {
    if (defaultSelectedId != null) return defaultSelectedId
    if (methods.length > 0) return methods[0].id
    return null
  })

  React.useEffect(() => {
    if (defaultSelectedId != null) {
      setSelectedId(defaultSelectedId)
    }
  }, [defaultSelectedId])

  const handleSelect = (id: string | number) => {
    setSelectedId(id)
    onSelectionChange?.(id)
  }

  const handleKeyDown = (event: React.KeyboardEvent, id: string | number) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      handleSelect(id)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-xl border bg-card p-6 text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-3">
        <h3 id={titleId} className="text-xl font-semibold leading-none tracking-tight">
          {title}
        </h3>
        <button
          type="button"
          onClick={onActionClick}
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
        >
          <Plus className="size-4" strokeWidth={2} />
          {actionText}
        </button>
      </div>

      <motion.div
        className="space-y-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        role="radiogroup"
        aria-labelledby={titleId}
      >
        {methods.map((method) => {
          const isSelected = selectedId === method.id
          return (
            <motion.div
              key={String(method.id)}
              variants={itemVariants}
              onClick={() => handleSelect(method.id)}
              onKeyDown={(e) => handleKeyDown(e, method.id)}
              className="flex cursor-pointer items-center rounded-lg border p-4 transition-all duration-300 hover:bg-muted/50"
              style={{
                borderColor: isSelected ? "hsl(var(--primary))" : "hsl(var(--border))",
                boxShadow: isSelected ? "0 0 0 2px hsl(var(--primary))" : "none",
              }}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
            >
              <div className="shrink-0">{method.icon}</div>
              <div className="ml-4 min-w-0 flex-1">
                <p className="font-medium text-card-foreground">{method.label}</p>
                <p className="text-sm text-muted-foreground">{method.description}</p>
              </div>
              <div
                className="ml-4 flex size-6 shrink-0 items-center justify-center rounded-full border-2"
                style={{
                  borderColor: isSelected ? "hsl(var(--primary))" : "hsl(var(--border))",
                }}
              >
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="size-3 rounded-full bg-primary"
                    />
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}
