import { cn } from "@/lib/utils";

interface BrainrotGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export function BrainrotGauge({ score, size = "md" }: BrainrotGaugeProps) {
  // Determine color based on severity
  let colorClass = "text-success";
  let label = "SAFE";
  
  if (score > 30) {
    colorClass = "text-yellow-400";
    label = "WARNING";
  }
  if (score > 70) {
    colorClass = "text-destructive";
    label = "CRITICAL";
  }

  // Calculate circle properties
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
  };

  return (
    <div className={cn("relative flex items-center justify-center", sizeClasses[size])}>
      <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/30"
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-all duration-1000 ease-out", colorClass)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-display font-bold", textSizes[size], colorClass)}>
          {score}
        </span>
        {size !== "sm" && (
          <span className={cn("text-[8px] md:text-[10px] font-mono tracking-widest opacity-80", colorClass)}>
            {label}
          </span>
        )}
      </div>
      
      {/* Glow effect for high scores */}
      {score > 70 && (
        <div className={cn(
          "absolute inset-0 rounded-full animate-pulse blur-xl opacity-20 bg-destructive",
          sizeClasses[size]
        )} />
      )}
    </div>
  );
}
