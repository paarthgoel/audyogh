'use client'

import { Button } from "@nextui-org/react"
import { MdTableView, MdFormatListBulleted } from "react-icons/md"

interface ViewToggleProps {
  view: 'table' | 'list'
  onViewChange: (view: 'table' | 'list') => void
}

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        color={view === 'table' ? 'primary' : 'default'}
        size="sm"
        onClick={() => onViewChange('table')}
        startContent={<MdTableView className="h-4 w-4" />}
      >
        Table
      </Button>
      <Button
        color={view === 'list' ? 'primary' : 'default'}
        size="sm"
        onClick={() => onViewChange('list')}
        startContent={<MdFormatListBulleted className="h-4 w-4" />}
      >
        List
      </Button>
    </div>
  )
}

