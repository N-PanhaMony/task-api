import express from 'express';

import tasksRouter from './routes/tasks.js';



const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/v1/tasks', tasksRouter);


app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is healthy' ,time : new Date().toISOString()});    

});

const Greeting = {
  en: 'Hello',
  fr: 'Bonjour',
  es: 'Hola',
};

 app.get('/api/hello/:name', (req, res) => {
  const { name } = req.params;
  const { lang = 'en' } = req.query;
  const code = String(lang).toLowerCase();
  const greeting = Greeting[code];
 
  if (!greeting) {
    return res.status(400).json({
        error: 'Bad Request',
        message: `Language '${lang}' is not supported. Supported languages are: ${Object.keys(Greeting).join(', ')}`,
        time : new Date().toISOString()
    });
    }
    return res.json({
        message: `${greeting}, ${req.params.name}!`,
        lang,
        time : new Date().toISOString()
    });
});

 app.post('/api/echo', (req, res) => {
    res.json ({ 
       method: req.method,
       url: req.originalUrl,
       contenttype: req.get('Content-Type') ?? 'Not specified',
       body: req.body ?? null,
       time : new Date().toISOString()
    });
    });

app.use((req, res) => {
    res.status(404).json({ 
        error: 'Not Found', 
        message : `Route ${req.method} ${req.originalUrl} not found`,
        time : new Date().toISOString() });

 });



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});