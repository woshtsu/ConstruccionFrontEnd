"use client"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Construction } from "lucide-react"
import type { ReactNode } from "react"

interface ComingSoonButtonProps {
  children: ReactNode
  icon?: ReactNode
}

export function ComingSoonButton({ children, icon }: ComingSoonButtonProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            disabled
            className="opacity-50 cursor-not-allowed border-border text-muted-foreground bg-transparent"
          >
            {icon}
            {children}
            <Construction className="ml-2 h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent className="bg-popover border-border text-popover-foreground">
          <p>🚧 Próximamente / En Desarrollo</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
