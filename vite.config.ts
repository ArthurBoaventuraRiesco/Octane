import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const proxy={'/api':'http://127.0.0.1:8080'};
export default defineConfig({plugins:[react()],build:{rollupOptions:{output:{manualChunks:{charts:["recharts"],react:["react","react-dom"]}}}},server:{host:'0.0.0.0',port:5173,proxy},preview:{host:'0.0.0.0',proxy}});
