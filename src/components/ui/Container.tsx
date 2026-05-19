import { cn } from "@/lib/utils";

type ContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export const Container = ({ children, className }: ContainerProps) => (
  <div className={cn("mx-auto w-full max-w-3xl px-6 md:max-w-4xl lg:px-8", className)}>
    {children}
  </div>
);
