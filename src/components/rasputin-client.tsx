"use client";

import { useEffect, useState } from "react";
import { Clock, RefreshCw, Smartphone, Copy, Check } from "lucide-react";
import { WindowFrame } from "@/components/ui/window-frame";

interface OtpData {
  success: boolean;
  otp: string;
  expiryTime: string;
  remainingTime: number;
}

interface ErrorResponse {
  message: string;
  error: boolean;
  data?: any;
}

interface RasputinClientProps {
  initialOtpData: OtpData | ErrorResponse;
}

export default function RasputinClient({
  initialOtpData,
}: RasputinClientProps) {
  const [otpData, setOtpData] = useState<OtpData | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Initialize with server data
  useEffect(() => {
    if ("success" in initialOtpData && initialOtpData.success) {
      setOtpData(initialOtpData);
      setTimeRemaining(initialOtpData.remainingTime);
      setError(null);
    } else {
      const errorResult = initialOtpData as ErrorResponse;
      setError(errorResult.message || "Failed to get OTP");
    }
  }, [initialOtpData]);

  const refreshPage = () => {
    window.location.reload();
  };

  const copyOtp = async () => {
    if (otpData?.otp) {
      await navigator.clipboard.writeText(otpData.otp);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Countdown timer
  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            window.location.reload();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeRemaining]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const getProgressPercentage = () => {
    // Assuming 2 minutes (120 seconds) is the total time
    const totalTime = 120;
    return ((totalTime - timeRemaining) / totalTime) * 100;
  };

  if (error) {
    return (
      <div className="w-full max-w-sm mx-auto">
        <WindowFrame label="RASPUTIN.ERR" bodyClassName="p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-hunt-danger/10 flex items-center justify-center">
            <RefreshCw className="h-5 w-5 text-hunt-danger" />
          </div>
          <h3 className="text-hunt-ink font-medium mb-2">Connection Error</h3>
          <p className="text-hunt-ink-muted text-sm mb-6">{error}</p>
          <button
            onClick={refreshPage}
            className="w-full py-3 bg-hunt-ink hover:bg-black text-hunt-foreground rounded-sm font-mono font-bold uppercase tracking-wide text-sm transition-colors"
          >
            Try Again
          </button>
        </WindowFrame>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <WindowFrame label="RASPUTIN.SYS" bodyClassName="p-8">
        {/* Header */}
        <div className="text-center space-y-1 mb-6">
          <h1 className="text-2xl font-display font-bold text-hunt-ink">Rasputin</h1>
          <p className="text-hunt-ink-muted text-sm">
            Your temporary verification code
          </p>
        </div>

        {/* OTP Display */}
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="flex justify-center gap-2 mb-4">
              {(otpData?.otp ?? "000000").split("").map((digit, index) => (
                <div
                  key={index}
                  className="w-10 h-12 bg-hunt-canvas-muted/5 border-2 border-hunt-ink rounded-sm flex items-center justify-center text-lg font-mono font-bold text-hunt-ink"
                >
                  {digit}
                </div>
              ))}
            </div>

            <button
              onClick={copyOtp}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm text-hunt-ink-muted hover:text-hunt-ink transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-hunt-success" />
                  <span className="text-hunt-success">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy code</span>
                </>
              )}
            </button>
          </div>

          {/* Timer Section */}
          <div className="space-y-4">
            <div className="w-full h-2 bg-hunt-border/40 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-1000 rounded-full"
                style={{
                  background:
                    timeRemaining <= 30
                      ? "linear-gradient(to right, var(--hunt-danger), #FF69B4)"
                      : "linear-gradient(to right, var(--hunt-accent), var(--hunt-danger))",
                  width: `${100 - getProgressPercentage()}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-center gap-2">
              <Clock className="h-4 w-4 text-hunt-ink-muted" />
              <span className="text-sm text-hunt-ink-muted">Expires in</span>
              <span
                className={`font-mono text-sm font-medium ${
                  timeRemaining <= 30 ? "text-hunt-danger" : "text-hunt-ink"
                }`}
              >
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>

          <button
            onClick={refreshPage}
            className="w-full py-3 border-2 border-hunt-ink text-hunt-ink hover:bg-hunt-ink hover:text-hunt-foreground rounded-sm font-mono font-bold uppercase tracking-wide text-sm transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 pt-6 border-t border-hunt-border">
          <p className="text-hunt-ink-muted text-sm inline-flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5" />
            Don&apos;t have the app?{" "}
            <a
              href="#"
              className="text-hunt-accent-ink hover:text-hunt-ink transition-colors font-medium"
            >
              Download here
            </a>
          </p>
        </div>
      </WindowFrame>
    </div>
  );
}
