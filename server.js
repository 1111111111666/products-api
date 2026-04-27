const express = require("express");
const fs = require('node:fs/promises');
const path = require('node:path');

const app = express();
const PORT = 3000;

// Путь к файлу с данными
const DATA_FILE = path.join(
    __dirname, 'data', 'products.json' 
);

// Функция для чтения продуктов
async function readProducts() {
    const data = await fs.readFile(DATA_FILE, 'utf8');  
    return JSON.parse(data);  
}

// API эндпоинты
app.get("/", (req, res) => {
    res.json({ message: 'API is running' });
});

// Получить все продукты
app.get("/products", async (req, res) => {
    try {
        const products = await readProducts();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка чтения файла' });
    }
});

app.get('/api/products',async(req,res,next)=>{
    try{
        const products = await readProducts();
        res.status(200).json(products);
    } catch(error){
        next(error);
    }
});

function toPositiveInteger(value) {
    const number = Number(value);
    if (!Number.isInteger(number) || number <= 0) return null;
    return number;
}

app.get('/api/products/:id', async (req, res, next) => {
    try {
        const id = toPositiveInteger(req.params.id);
        
        if (id === null) {
            return res.status(400).json({ error: 'id должен быть положительным числом' });
        }
        
        const products = await readProducts();
        const product = products.find(item => item.id === id);
        
        if (!product) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.status(200).json(product);
    } catch (error) {
        next(error);
    }
});
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
