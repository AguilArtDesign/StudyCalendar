import { useEffect, useState } from "react";
import { TrashBin } from "@gravity-ui/icons";
import { Alert, AlertDialog, Button } from "@heroui/react";
import type { Subject } from "../types/subject";
import { requestErrorMessage } from "../utils/request-error";

interface DeleteSubjectDialogProps {
  subject: Subject | null;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: (id: string) => Promise<unknown>;
}

export function DeleteSubjectDialog({ subject, onOpenChange, onConfirm }: DeleteSubjectDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (subject) setError(null);
  }, [subject]);

  const handleDelete = async () => {
    if (!subject) return;
    setIsPending(true);
    setError(null);

    try {
      await onConfirm(subject.id);
      onOpenChange(false);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos eliminar la materia"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialog.Backdrop isOpen={Boolean(subject)} onOpenChange={onOpenChange}>
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger"><TrashBin width={20} height={20} /></AlertDialog.Icon>
              <AlertDialog.Heading>Eliminar materia</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              ¿Seguro que quieres eliminar <strong>{subject?.name}</strong>? Las tareas asociadas se conservarán, pero quedarán sin materia.
              {error ? (
                <Alert status="danger">
                  <Alert.Indicator />
                  <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
                </Alert>
              ) : null}
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="ghost" onPress={() => onOpenChange(false)} isDisabled={isPending}>Cancelar</Button>
              <Button variant="danger" onPress={() => void handleDelete()} isPending={isPending}>
                {isPending ? "Eliminando…" : "Eliminar"}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
