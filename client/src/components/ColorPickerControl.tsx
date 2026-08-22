import {
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  Label,
  ListBox,
  Select,
  parseColor,
} from "@heroui/react";
import { useState } from "react";

interface ColorPickerControlProps {
  value: string;
  onChange: (value: string) => void;
}

export function ColorPickerControl({ value, onChange }: ColorPickerControlProps) {
  const [fieldMode, setFieldMode] = useState<"hex" | "rgb">("hex");
  const parsedColor = parseColor(value);
  const updateColor = (nextColor: typeof parsedColor | null) => {
    if (nextColor) onChange(nextColor.toString("hex").toUpperCase());
  };

  return (
    <ColorPicker value={parsedColor} onChange={updateColor}>
      <ColorPicker.Trigger className="subject-color-trigger">
        <ColorSwatch />
        <span>{value}</span>
      </ColorPicker.Trigger>
      <ColorPicker.Popover className="color-picker-panel">
        <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness">
          <ColorArea.Thumb />
        </ColorArea>
        <ColorSlider className="color-picker-hue" channel="hue" colorSpace="hsb">
          <Label>Hue</Label>
          <ColorSlider.Output />
          <ColorSlider.Track><ColorSlider.Thumb /></ColorSlider.Track>
        </ColorSlider>
        <Select
          aria-label="Formato del color"
          value={fieldMode}
          variant="secondary"
          onChange={(nextMode) => setFieldMode(nextMode as "hex" | "rgb")}
        >
          <Select.Trigger>
            <Select.Value className="uppercase" />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              <ListBox.Item id="hex" textValue="HEX">
                HEX
                <ListBox.ItemIndicator />
              </ListBox.Item>
              <ListBox.Item id="rgb" textValue="RGB">
                RGB
                <ListBox.ItemIndicator />
              </ListBox.Item>
            </ListBox>
          </Select.Popover>
        </Select>
        <div className="color-picker-fields">
          {fieldMode === "hex" ? (
            <ColorField
              aria-label="HEX"
              className="color-picker-fields__hex"
              fullWidth
              value={parsedColor}
              onChange={updateColor}
            >
              <ColorField.Group fullWidth variant="secondary"><ColorField.Input /></ColorField.Group>
            </ColorField>
          ) : (
            (["red", "green", "blue"] as const).map((channel) => (
              <ColorField
                key={channel}
                fullWidth
                channel={channel}
                colorSpace="rgb"
                value={parsedColor}
                onChange={updateColor}
                aria-label={channel}
              >
                <ColorField.Group fullWidth variant="secondary"><ColorField.Input /></ColorField.Group>
              </ColorField>
            ))
          )}
        </div>
      </ColorPicker.Popover>
    </ColorPicker>
  );
}
