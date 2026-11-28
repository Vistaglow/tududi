import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ProjectTasksSection from '../ProjectTasksSection';

jest.mock('../../Task/TaskList', () => ({
    __esModule: true,
    default: () => <div data-testid="task-list" />,
}));

const t = ((key: string, fallback?: string) => fallback ?? key) as any;

const baseProps = {
    displayTasks: [],
    onTaskUpdate: jest.fn(),
    onTaskCompletionToggle: jest.fn(),
    onTaskDelete: jest.fn(),
    onToggleToday: jest.fn(),
    allProjects: [],
    showCompleted: false,
    taskSearchQuery: '',
    t,
};

describe('ProjectTasksSection new task button', () => {
    it('shows a New task button above the list that calls onNewTask', () => {
        const onNewTask = jest.fn();
        render(
            <ProjectTasksSection
                {...baseProps}
                displayTasks={[{ uid: 'a', name: 'A' } as any]}
                onNewTask={onNewTask}
            />
        );

        const button = screen.getByRole('button', { name: 'New task' });
        expect(
            button.compareDocumentPosition(screen.getByTestId('task-list')) &
                Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();

        fireEvent.click(button);
        expect(onNewTask).toHaveBeenCalledTimes(1);
    });

    it('still shows the button when the project has no tasks', () => {
        render(<ProjectTasksSection {...baseProps} onNewTask={jest.fn()} />);
        expect(
            screen.getByRole('button', { name: 'New task' })
        ).toBeInTheDocument();
    });

    it('hides the button when no handler is given', () => {
        render(<ProjectTasksSection {...baseProps} />);
        expect(
            screen.queryByRole('button', { name: 'New task' })
        ).not.toBeInTheDocument();
    });
});
