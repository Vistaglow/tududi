import React from 'react';
import {
    act,
    render,
    screen,
    fireEvent,
    waitFor,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import KanbanBoard from '../KanbanBoard';
import { emitCaptureSaved, useCaptureUi } from '../../../utils/captureUi';

jest.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string, fallback?: string) => fallback ?? key,
    }),
}));

jest.mock('../../../store/useStore', () => ({
    useStore: (selector: any) => selector({ projectsStore: { projects: [] } }),
}));

jest.mock('../../../utils/focus', () => ({
    useFocus: () => null,
    focusKey: () => '',
    appendFocusParams: () => {},
}));

jest.mock('../../../utils/tasksService', () => ({
    fetchTaskOrder: jest.fn().mockResolvedValue([]),
    saveTaskOrder: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../Task/TaskItem', () => ({
    __esModule: true,
    default: ({ task }: any) => <div>{task.name}</div>,
}));

const CaptureProbe: React.FC = () => {
    const ui = useCaptureUi();
    return <div data-testid="capture">{ui.open ? ui.target : 'closed'}</div>;
};

describe('KanbanBoard new task', () => {
    beforeEach(() => {
        (global as any).fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ tasks: [] }),
        });
    });

    it('opens the capture box for a task', async () => {
        render(
            <>
                <KanbanBoard />
                <CaptureProbe />
            </>
        );
        fireEvent.click(screen.getByTestId('kanban-new-task-button'));
        expect(screen.getByTestId('capture')).toHaveTextContent('task');
    });

    it('reloads the board after a task is captured', async () => {
        render(<KanbanBoard />);
        await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

        (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                tasks: [{ id: 1, uid: 'n1', name: 'Fresh task', status: 0 }],
            }),
        });
        act(() => emitCaptureSaved({ scope: null, items: [], undone: false }));

        expect(await screen.findByText('Fresh task')).toBeInTheDocument();
        expect(global.fetch).toHaveBeenCalledTimes(2);
    });
});
