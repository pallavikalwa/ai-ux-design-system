import { useState } from 'react'
import { Sparkles } from 'lucide-react'

export default function AiAvatar({ className = 'h-9 w-9', iconClassName = 'h-4 w-4' }) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 ring-2 ring-white shadow-[0_10px_18px_-8px_rgba(16,185,129,0.95)] ${className}`}
    >
      {!failed ? (
        <img
          src="/images/ai-avatar.png"
          alt="QuickAI assistant"
          draggable={false}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-white">
          <Sparkles className={iconClassName} />
        </span>
      )}
    </div>
  )
}
