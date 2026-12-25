import { useState } from 'react'

export default function UserAvatar({ className = 'h-10 w-10', textClassName = 'text-[15px]' }) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={`relative overflow-hidden rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white ${className}`}
    >
      {!failed ? (
        <img
          src="/images/avatar.png"
          alt="Shopper profile"
          draggable={false}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className={`flex h-full w-full items-center justify-center font-extrabold ${textClassName}`}>
          P
        </span>
      )}
    </div>
  )
}
