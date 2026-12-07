import { Router } from 'express';

const router = Router();

const fake = [
    { id: 1, title: 'Task 1', status: 'pending', priority: 'medium', completed: false },
    { id: 2, title: 'Task 2', status: 'in-progress', priority: 'high', completed: false },
]

router.get('/', (req, res) => {
    res.json({
        data: fake,
        meta: { page: 1, limit: 10, total: fake.length , totalPages: 1, hasNextPage: false, hasPrevPage: false  }       
    })  
});

router.get('/:id', (req, res) => {
    const task = fake.find(t => t.id === parseInt(req.params.id));

    if (!task) {
        return res.status(404).json({
            error: 'Not Found',
            message: `Task with id ${req.params.id} not found`,
            time: new Date().toISOString()
        });
    }

    res.json({ data: task,});

});


export default router;
        

