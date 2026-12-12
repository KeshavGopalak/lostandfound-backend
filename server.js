import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import router from './routes/UserRoutes.js';

dotenv.config();

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI;
const app = express();

app.use(cors({
	origin: [
		'http://localhost:5173',
		'http://127.0.0.1:5173',
		'http://localhost:3000',
		'http://localhost:5000',
		'https://celebrated-dango-eebdaa.netlify.app',
		'https://foundifybykrish.netlify.app',
		'https://school-lostandfound.vercel.app',
		'https://lostandfound-backend-ii5p.onrender.com',
	],
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization'],
	credentials: true,
}));
app.use(express.json({ limit: '20mb' })); 
app.use(express.urlencoded({ limit: '20mb', extended: true }));

app.get('/', (req, res) => {
	res.json({
		status: 'ok',
		service: 'Lost & Found API',
		env: process.env.NODE_ENV || 'development',
		routes: ['/health', '/users/login', '/users/register', '/users/reports', '/users/getclaims'],
	});
});

app.get('/health', (req, res) => {
	res.json({ status: 'ok', env: process.env.NODE_ENV || 'development' });
});

app.get('/config', (req, res) => {
	res.json({
		port: PORT,
		mongoUriSet: !!MONGO_URI,
		apiKeySet: !!process.env.API_KEY,
	});
});

app.use('/users', router);

function startServer() {
	app.listen(PORT, () => {
		console.log(`Server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
	});
}

if (!MONGO_URI) {
	console.error('MONGO_URI is not set in environment; exiting');
	process.exit(1);
}

mongoose.set('strictQuery', false);
mongoose
	.connect(MONGO_URI)
	.then(() => {
		console.log('Connected to MongoDB');
		startServer();
	})
	.catch((err) => {
		console.error('Failed to connect to MongoDB', err);
		process.exit(1);
	});

