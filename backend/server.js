const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let items = [];
app.get('/api/items', (req, res) => {
    res.json(items);
});

app.post('/api/items', (req, res) => {
    const item = { id: Date.now(), ...req.body };
    items.push(item);
    res.json(item);
});
// 2. STUDENTS API
let students = [
  { name: 'abdul', reg: '005', className: 'S.2', status: 'Active' },
  { name: 'Mary', reg: '006', className: 'S.3', status: 'Active' },
]

app.get('/api/students', (req, res) => {
  res.json(students)
})

app.post('/api/students', (req, res) => {
  students.push(req.body)
  res.json(req.body)
})

app.delete('/api/students/:reg', (req, res) => {
  students = students.filter(s => s.reg !== req.params.reg)
  res.json({ ok: true })
})


app.listen(process.env.PORT || 5000, () => console.log('backend running'));
