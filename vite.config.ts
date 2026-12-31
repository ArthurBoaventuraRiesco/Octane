import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const proxy={'/api':'http://127.0.0.1:8080'};
export default defineConfig({plugins:[react()],build:{rollupOptions:{output:{manualChunks(id){if(/node_modules\/(react|react-dom|scheduler|react-is)\//.test(id)) return 'react-vendor'; if(/node_modules\/(recharts|d3-[^/]+|victory-vendor|react-smooth|recharts-scale|decimal.js-light|eventemitter3|tiny-invariant|lodash|lodash-es)\//.test(id)) return 'chart-vendor';}}}},server:{host:'0.0.0.0',port:5173,proxy},preview:{host:'0.0.0.0',proxy}});
