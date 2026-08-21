import { useState } from "react";
import { ArrowRotateRight, BookOpen, Pencil, Plus, TrashBin } from "@gravity-ui/icons";
import { Alert, Button, Card, Chip, Skeleton, toast, Typography } from "@heroui/react";
import { DeleteSubjectDialog } from "../components/DeleteSubjectDialog";
import { SubjectFormModal } from "../components/SubjectFormModal";
import { useSubjects } from "../hooks/useSubjects";
import type { Subject, SubjectInput } from "../types/subject";

export function SubjectsPage() {
  const { subjects, isLoading, error, loadSubjects, createSubject, updateSubject, deleteSubject } = useSubjects();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const openCreate = () => {
    setEditingSubject(null);
    setIsFormOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setIsFormOpen(true);
  };

  const handleSave = async (input: SubjectInput) => {
    if (editingSubject) {
      await updateSubject(editingSubject.id, input);
      toast.success("Materia actualizada", { description: "Los cambios ya están disponibles en el calendario." });
      return;
    }

    await createSubject(input);
    toast.success("Materia creada", { description: "Ya puedes asignarla a tus tareas." });
  };

  const handleDelete = async (id: string) => {
    await deleteSubject(id);
    toast.success("Materia eliminada", { description: "Las tareas asociadas se conservaron sin materia." });
  };

  return (
    <div className="page-stack subjects-page">
      <section className="subjects-hero" aria-labelledby="subjects-title">
        <div>
          <Chip color="accent" variant="soft">Organización académica</Chip>
          <Typography.Heading level={2} id="subjects-title">Tus materias</Typography.Heading>
          <Typography.Paragraph color="muted">
            Agrupa tus próximas tareas y reconoce cada asignatura por su color.
          </Typography.Paragraph>
        </div>
        <Button variant="primary" onPress={openCreate}>
          <Plus width={18} height={18} /> Nueva materia
        </Button>
      </section>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content><Alert.Description>{error}</Alert.Description></Alert.Content>
          <Button size="sm" variant="ghost" onPress={() => void loadSubjects()}>
            <ArrowRotateRight width={16} height={16} /> Reintentar
          </Button>
        </Alert>
      ) : null}

      {isLoading ? (
        <div className="subjects-grid" aria-label="Cargando materias">
          {[0, 1, 2].map((item) => <Skeleton key={item} className="subject-card-skeleton" />)}
        </div>
      ) : null}

      {!isLoading && !error && subjects.length === 0 ? (
        <Card className="subjects-empty-card">
          <Card.Content>
            <span className="empty-card__icon" aria-hidden="true"><BookOpen width={27} height={27} /></span>
            <Typography.Heading level={3}>Aún no tienes materias</Typography.Heading>
            <Typography.Paragraph color="muted" size="sm">
              Crea la primera para empezar a ordenar tu semestre por asignaturas.
            </Typography.Paragraph>
            <Button variant="primary" onPress={openCreate}><Plus width={18} height={18} /> Crear materia</Button>
          </Card.Content>
        </Card>
      ) : null}

      {!isLoading && subjects.length > 0 ? (
        <section aria-label="Lista de materias">
          <div className="subjects-grid">
            {subjects.map((subject) => (
              <Card key={subject.id} className="subject-card">
                <div className="subject-card__accent" style={{ backgroundColor: subject.color }} />
                <Card.Content>
                  <div className="subject-card__main">
                    <span className="subject-card__swatch" style={{ backgroundColor: subject.color }} aria-hidden="true" />
                    <div>
                      <Typography.Heading level={3}>{subject.name}</Typography.Heading>
                      <Typography color="muted" type="body-sm">{subject.color}</Typography>
                    </div>
                  </div>
                  <div className="subject-card__actions">
                    <Button size="sm" variant="ghost" aria-label={`Editar ${subject.name}`} onPress={() => openEdit(subject)}>
                      <Pencil width={17} height={17} /> Editar
                    </Button>
                    <Button size="sm" variant="ghost" aria-label={`Eliminar ${subject.name}`} onPress={() => setDeletingSubject(subject)}>
                      <TrashBin width={17} height={17} />
                    </Button>
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <SubjectFormModal
        isOpen={isFormOpen}
        subject={editingSubject}
        onOpenChange={setIsFormOpen}
        onSubmit={handleSave}
      />
      <DeleteSubjectDialog
        subject={deletingSubject}
        onOpenChange={(isOpen) => { if (!isOpen) setDeletingSubject(null); }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
