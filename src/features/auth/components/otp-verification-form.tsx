import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Typography } from "@/components/ui/typography"
import type { OtpVerificationResult } from "@/features/auth/api/registration-otp"

const codeLength = 6

type OtpVerificationFormProps = {
  expiresAt: number
  onVerify: (code: string, signal: AbortSignal) => Promise<OtpVerificationResult>
  onVerified: () => void
  expiredAction: ReactNode
}

export function OtpVerificationForm({ expiresAt, onVerify, onVerified, expiredAction }: OtpVerificationFormProps) {
  const inputId = useId()
  const feedbackId = useId()
  const request = useRef<AbortController | null>(null)
  const [code, setCode] = useState("")
  const [now, setNow] = useState(Date.now)
  const [serverExpired, setServerExpired] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState<"invalid" | "unavailable" | null>(null)
  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000))
  const expired = serverExpired || seconds === 0
  const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

  useEffect(() => {
    if (expired) return

    const updateTime = () => setNow(Date.now())
    const timer = window.setInterval(updateTime, 250)
    document.addEventListener("visibilitychange", updateTime)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", updateTime)
    }
  }, [expired])

  useEffect(() => () => request.current?.abort(), [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (request.current || expired || code.length !== codeLength) return
    if (Date.now() >= expiresAt) {
      setNow(Date.now())
      return
    }

    const controller = new AbortController()
    request.current = controller
    setVerifying(true)
    setError(null)

    try {
      const result = await onVerify(code, controller.signal)
      if (controller.signal.aborted) return
      if (result === "verified") onVerified()
      if (result === "invalid") setError("invalid")
      if (result === "expired") setServerExpired(true)
    } catch {
      if (!controller.signal.aborted) setError("unavailable")
    } finally {
      request.current = null
      if (!controller.signal.aborted) setVerifying(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <Typography as="label" variant="label-lg" htmlFor={inputId} className="block">Verification code</Typography>
        <InputOTP
          id={inputId}
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={codeLength}
          pattern={REGEXP_ONLY_DIGITS}
          pasteTransformer={(value) => value.replace(/[\s-]/g, "")}
          value={code}
          onChange={(value) => {
            setCode(value)
            setError(null)
          }}
          disabled={expired || verifying}
          aria-invalid={!expired && error === "invalid"}
          aria-describedby={expired || error ? feedbackId : undefined}
        >
          <InputOTPGroup aria-hidden="true" className="grid w-full grid-cols-6">
            {Array.from({ length: codeLength }, (_, index) => (
              <InputOTPSlot key={index} index={index} className="w-full" aria-invalid={!expired && error === "invalid"} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {!expired && error && (
          <Typography id={feedbackId} variant="body-md" role="alert" className="text-destructive">
            {error === "invalid" ? "That code is incorrect. Try again." : "Could not verify the code. Try again."}
          </Typography>
        )}
      </div>

      <div className="space-y-3 border-t border-ink pt-3">
        {expired ? (
          <>
            <Typography id={feedbackId} variant="body-md" role="status" className="text-destructive">
              This code has expired.
            </Typography>
            {expiredAction}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-3" role="timer">
              <Typography as="span" variant="body-md">Expires in</Typography>
              <span className="font-mono text-sm tabular-nums">{countdown}</span>
            </div>
            <Button type="submit" className="w-full" disabled={verifying || code.length !== codeLength}>
              {verifying ? "Verifying…" : "Verify code"}
            </Button>
          </>
        )}
      </div>
    </form>
  )
}
