import { GraduationCap } from "@gravity-ui/icons";
import { Typography } from "@heroui/react";

export function Brand() {
  return (
    <div className="brand" aria-label="Study Organizer">
      <span className="brand__mark" aria-hidden="true">
        <GraduationCap width={24} height={24} />
      </span>
      <span className="brand__copy">
        <Typography weight="semibold">Study</Typography>
        <Typography color="muted" type="body-sm">
          Organizer
        </Typography>
      </span>
    </div>
  );
}
