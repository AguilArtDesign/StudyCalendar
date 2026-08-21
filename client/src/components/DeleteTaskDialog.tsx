import { useEffect, useState } from "react";
import { TrashBin } from "@gravity-ui/icons";
import { Alert, AlertDialog, Button } from "@heroui/react";
import type { Task } from "../types/task";
import { requestErrorMessage } from "../utils/request-error";

interface DeleteTaskDialogProps {
  task: Task | null;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: (id: string) => Promise<unknown>;
}

export function DeleteTaskDialog({ task, onOpenChange, onConfirm }: DeleteTaskDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (task) setError(null);
  }, [task]);

  const handleDelete = async () => {
    if (!task) return;
    setIsPending(true);
    setError(null);

    try {
      await onConfirm(task.id);
      onOpenChange(false);
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos eliminar la tarea"));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialog.Backdrop isOpen={Boolean(task)} onOpenChange={onOpenChange}>
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger"><TrashBin width={20} height={20} /></AlertDialog.Icon>
              <AlertDialog.Heading>Eliminar tarea</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              ¿Seguro que quieres eliminar <strong>{task?.title}</strong>? Esta acción también eliminará sus recordatorios futuros.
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
                {isPending ? "Eliminando…" : "Eliminar tarea"}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
