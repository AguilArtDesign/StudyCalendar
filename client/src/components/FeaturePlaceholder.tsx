import type { ReactNode } from "react";
import { Typography } from "@heroui/react";

interface FeaturePlaceholderProps {
  description: string;
  icon: ReactNode;
  title: string;
}

export function FeaturePlaceholder({ description, icon, title }: FeaturePlaceholderProps) {
  return (
    <div className="feature-placeholder">
      <span className="feature-placeholder__icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <Typography.Heading level={2}>{title}</Typography.Heading>
        <Typography.Paragraph color="muted">{description}</Typography.Paragraph>
      </div>
    </div>
  );
}
