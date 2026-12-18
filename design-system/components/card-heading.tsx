import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

interface CardHeadingProps {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** Controles a la derecha (en móvil bajan debajo del título). */
  action?: ReactNode;
  /** Nivel del título (h2 por defecto). */
  as?: "h2" | "h3";
  className?: string;
}

/**
 * Encabezado de las cards de contenido del panel: ícono en recuadro gris,
 * título, una frase corta y, opcional, controles a la derecha. Es el mismo
 * encabezado de las gráficas y tablas de Visitas, Tráfico, Ventas, etc.
 */
export function CardHeading({ icon: Icon, title, description, action, as: Heading = "h2", className }: CardHeadingProps) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <Heading className="text-base font-semibold text-foreground">{title}</Heading>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
