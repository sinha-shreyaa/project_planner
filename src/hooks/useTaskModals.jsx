// Purpose: Shared add / edit / view / delete flow so every page can open the task drawer and confirm dialog.
import { useCallback, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import Modal from '../components/Modal';
import TaskDetailsModal from '../components/TaskDetailsModal';
import TaskForm, { TASK_FORM_ID } from '../components/TaskForm';
import { useTasks } from '../context/TaskContext';

/**
 * One place that handles the add / edit / view / delete modals.
 * Any page can use it:
 *   const { openAdd, openEdit, openView, askDelete, modals } = useTaskModals();
 *   ...and render {modals} somewhere in its JSX.
 */
export default function useTaskModals() {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const [modal, setModal] = useState(null); // { type: 'form' | 'view' | 'delete', taskId?, defaults? }

  const close = useCallback(() => setModal(null), []);
  const openAdd = useCallback((defaults = {}) => setModal({ type: 'form', defaults }), []);
  const openEdit = useCallback((task) => setModal({ type: 'form', taskId: task.id }), []);
  const openView = useCallback((task) => setModal({ type: 'view', taskId: task.id }), []);
  const askDelete = useCallback((task) => setModal({ type: 'delete', taskId: task.id }), []);

  // Look the task up by id so the modal always shows the latest data.
  const task = modal && modal.taskId ? tasks.find((item) => item.id === modal.taskId) : null;

  let content = null;

  if (modal && modal.type === 'form' && (!modal.taskId || task)) {
    content = (
      <Modal
        key={task ? task.id : 'new-task'}
        title={task ? 'Edit task' : 'Add new task'}
        variant="drawer"
        onClose={close}
        footer={
          <>
            <button type="button" className="btn btn-soft" onClick={close}>
              Cancel
            </button>
            <button type="submit" form={TASK_FORM_ID} className="btn btn-primary">
              {task ? 'Save changes' : 'Add task'}
            </button>
          </>
        }
      >
        <TaskForm
          task={task}
          defaults={modal.defaults}
          onSubmit={(values) => {
            if (task) updateTask(task.id, values);
            else addTask(values);
            close();
          }}
        />
      </Modal>
    );
  } else if (modal && modal.type === 'view' && task) {
    content = (
      <TaskDetailsModal
        task={task}
        onClose={close}
        onEdit={openEdit}
        onDelete={askDelete}
      />
    );
  } else if (modal && modal.type === 'delete' && task) {
    content = (
      <ConfirmModal
        title="Delete task?"
        message={`“${task.title}” will be permanently removed. This can’t be undone.`}
        confirmLabel="Delete task"
        onCancel={close}
        onConfirm={() => {
          deleteTask(task.id);
          close();
        }}
      />
    );
  }

  return { openAdd, openEdit, openView, askDelete, modals: content };
}
