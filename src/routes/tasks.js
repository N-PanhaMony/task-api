import { Router } from 'express';
import { sendOk, sendList, sendCreated, sendNoContent, sendError } from '../utils/response.js';

const router = Router();

const now = () => new Date().toISOString(); // get current time string
let nextId = 3; // start at 3 since 1 and 2 exist

const tasks = [ // in-memory list, wipes on restart
    { id: 1, title: 'learn API design', description: null, status: 'todo', priority: 'high', dueDate: null, createdAt: now(), updatedAt: now() },
    { id: 2, title: 'learn Express.js', description: null, status: 'done', priority: 'low', dueDate: '2026-12-31', createdAt: now(), updatedAt: now() }
];

const parseId = (value) => { // must be positive num, else null
    const id = parseInt(value, 10);
    return Number.isInteger(id) && id > 0 ? id : null;
};

router.get('/', (req, res) => { // get all tasks (200)
    sendList(res, tasks, { page: 1, limit: 10, total: tasks.length, totalPages: 1, hasNextPage: false, hasPrevPage: false }); // fake pagination for now
});

router.get('/:id', (req, res) => {
    const id = parseId(req.params.id); // grab id from url
    if (!id) return sendError(res, 400, 'INVALID_ID', 'The provided ID is not valid.'); // bad id -> 400

    const task = tasks.find(t => t.id === id); // look for matching task
    if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', `Task with ID ${id} not found.`); // not there -> 404

    sendOk(res, task); // found it -> 200
});

router.post('/', (req, res) => {
    const title = req.body?.title; // safe grab if body empty

    if (typeof title !== 'string' || title.trim() === '') { // title cant be blank
        return sendError(res, 400, 'Validation_error', 'Invalid request body.', [{
            field: 'title',
            message: 'The title is required and must be a non-empty string.'
        }]);
    }

    const Task = {
        id: nextId++, // give current id, then +1 for next
        title: title.trim(), // cut extra spaces
        description: req.body?.description || null,
        status: req.body?.status || 'todo',
        priority: req.body?.priority || 'medium',
        dueDate: req.body?.dueDate || null,
        createdAt: now(),
        updatedAt: now()
    };

    tasks.push(Task); // push to list
    sendCreated(res, Task, `/api/v1/tasks/${Task.id}`); // created -> 201 + new url
});

router.delete('/:id', (req, res) => {
    const id = parseId(req.params.id); // grab id from url

    if (id === null) { // bad id -> 400
        return sendError(res, 400, 'INVALID_ID', 'The provided ID is not valid.');
    }
    // e.g. id = 2 -> checks each task t until t.id === 2 (true), then find index of t (it soppose to be 1)
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) { // not there -> 404
        return sendError(res, 404, 'TASK_NOT_FOUND', `Task with ID ${id} not found.`);
    }

    tasks.splice(index, 1); // cut 1 item at that spot
    sendNoContent(res); // done -> 204
});

export default router;