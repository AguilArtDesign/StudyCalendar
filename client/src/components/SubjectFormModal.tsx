import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Palette } from "@gravity-ui/icons";
import {
  Alert,
  Button,
  ColorArea,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  Form,
  Input,
  Label,
  Modal,
  TextField,
  Typography,
  parseColor,
} from "@heroui/react";
import type { Subject, SubjectInput } from "../types/subject";
import { requestErrorMessage } from "../utils/request-error";

const DEFAULT_COLOR = "#4F46E5";

interface SubjectFormModalProps {
  isOpen: boolean;
  subject: Subject | null;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (input: SubjectInput) => Promise<unknown>;
}

export function SubjectFormModal({ isOpen, subject, onOpenChange, onSubmit }: SubjectFormModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(subject?.name ?? "");
      setColor(subject?.color ?? DEFAULT_COLOR);
      setError(null);
    }
  }, [isOpen, subject]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();

    if (normalizedName.length < 2) {
      setError("El nombre debe tener al menos 2 caracteres");
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      await onSubmit({ name: normalizedName, color });
      onOpenChange(false);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos guardar la materia"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="center" size="sm">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon><Palette width={20} height={20} /></Modal.Icon>
              <Modal.Heading>{subject ? "Editar materia" : "Nueva materia"}</Modal.Heading>
            </Modal.Header>
            <Form className="subject-form" onSubmit={handleSubmit}>
              <Modal.Body>
                <Typography.Paragraph color="muted" size="sm">
                  Usa un nombre claro y un color que puedas reconocer rápidamente en el calendario.
                </Typography.Paragraph>

                {error ? (
                  <Alert status="danger">
                    <Alert.Indicator />
                    <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
                  </Alert>
                ) : null}

                <TextField fullWidth isRequired maxLength={120} value={name} onChange={setName}>
                  <Label>Nombre de la materia</Label>
                  <Input autoFocus placeholder="Ej. Cálculo diferencial" />
                </TextField>

                <div className="subject-color-field">
                  <Typography weight="medium" type="body-sm">Color</Typography>
                  <ColorPicker value={parseColor(color)} onChange={(value) => setColor(value.toString("hex").toUpperCase())}>
                    <ColorPicker.Trigger className="subject-color-trigger">
                      <ColorSwatch />
                      <span>{color}</span>
                    </ColorPicker.Trigger>
                    <ColorPicker.Popover>
                      <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness">
                        <ColorArea.Thumb />
                      </ColorArea>
                      <ColorSlider channel="hue" colorSpace="hsb">
                        <ColorSlider.Track><ColorSlider.Thumb /></ColorSlider.Track>
                      </ColorSlider>
                    </ColorPicker.Popover>
                  </ColorPicker>
                </div>
              </Modal.Body>
              <Modal.Footer>
                <Button type="button" variant="ghost" onPress={() => onOpenChange(false)} isDisabled={isPending}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" isPending={isPending}>
                  {isPending ? "Guardando…" : subject ? "Guardar cambios" : "Crear materia"}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
